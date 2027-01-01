# C·START 本地学习站 + gcc 判题服务
# 用法：右键“使用 PowerShell 运行”，或双击 启动学习站-局域网.bat
# 关闭窗口即停止服务。

param(
    [int]$Port = 8765,
    [switch]$NoBrowser,
    [switch]$Lan,
    [string]$Pin = ''
)

$ErrorActionPreference = 'Stop'
try {
    [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
} catch { }

$Root = $PSScriptRoot
$script:Gcc = $null
$script:GccVersion = ''

function Find-Gcc {
    $cmd = Get-Command gcc.exe -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }

    $candidates = @(
        'C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\gcc.exe',
        'C:\Program Files\Dev-Cpp\MinGW64\bin\gcc.exe',
        'C:\Program Files (x86)\Dev-Cpp\MinGW32\bin\gcc.exe',
        'C:\msys64\ucrt64\bin\gcc.exe',
        'C:\msys64\mingw64\bin\gcc.exe',
        'C:\msys64\mingw32\bin\gcc.exe',
        'C:\MinGW\bin\gcc.exe',
        'C:\TDM-GCC-64\bin\gcc.exe',
        'C:\Program Files\CodeBlocks\MinGW\bin\gcc.exe',
        (Join-Path $env:LOCALAPPDATA 'Programs\Dev-Cpp\MinGW64\bin\gcc.exe')
    )
    foreach ($c in $candidates) {
        if ($c -and (Test-Path -LiteralPath $c)) { return $c }
    }
    return $null
}

# 抑制子进程崩溃时的 Windows 错误报告弹窗：崩溃程序会立刻以非零退出码结束，不再卡住 3 秒
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class CStartWinErrMode { [DllImport("kernel32.dll")] public static extern uint SetErrorMode(uint uMode); }'
[void][CStartWinErrMode]::SetErrorMode(0x0002)

# 每个连接在一个独立 runspace 中处理：死循环或慢编译不会再阻塞整站
$Worker = {
    param($client, $root, $port, $gcc, $gccVersion, $lanMode, $accessPin)

    function Get-MimeType([string]$ext) {
        switch ($ext.ToLowerInvariant()) {
            '.html' { 'text/html; charset=utf-8' }
            '.htm'  { 'text/html; charset=utf-8' }
            '.css'  { 'text/css; charset=utf-8' }
            '.js'   { 'application/javascript; charset=utf-8' }
            '.mjs'  { 'application/javascript; charset=utf-8' }
            '.json' { 'application/json; charset=utf-8' }
            '.webmanifest' { 'application/manifest+json; charset=utf-8' }
            '.svg'  { 'image/svg+xml' }
            '.png'  { 'image/png' }
            '.jpg'  { 'image/jpeg' }
            '.jpeg' { 'image/jpeg' }
            '.ico'  { 'image/x-icon' }
            '.woff2' { 'font/woff2' }
            '.txt'  { 'text/plain; charset=utf-8' }
            '.md'   { 'text/plain; charset=utf-8' }
            default { 'application/octet-stream' }
        }
    }

    function Send-Bytes($stream, [int]$status, [string]$contentType, [byte[]]$bytes, [string]$extraHeaders) {
        $statusText = @{
            200 = 'OK'; 204 = 'No Content'; 400 = 'Bad Request'; 403 = 'Forbidden';
            404 = 'Not Found'; 405 = 'Method Not Allowed'; 413 = 'Payload Too Large';
            415 = 'Unsupported Media Type'; 500 = 'Internal Server Error';
            503 = 'Service Unavailable'
        }
        $text = $statusText[$status]
        if (-not $text) { $text = 'OK' }
        $head = "HTTP/1.1 $status $text`r`n" +
                "Content-Type: $contentType`r`n" +
                "Content-Length: $($bytes.Length)`r`n" +
                "Connection: close`r`n" +
                "Cache-Control: no-store`r`n" +
                "X-Content-Type-Options: nosniff`r`n" +
                $(if ($extraHeaders) { $extraHeaders + "`r`n" } else { '' }) +
                "`r`n"
        $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
        $stream.Write($headBytes, 0, $headBytes.Length)
        if ($bytes.Length -gt 0) { $stream.Write($bytes, 0, $bytes.Length) }
        $stream.Flush()
    }

    function Send-Json($stream, $obj, [int]$status) {
        $json = $obj | ConvertTo-Json -Depth 8 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        Send-Bytes $stream $status 'application/json; charset=utf-8' $bytes ''
    }

    function Read-Request($stream) {
        $ms = New-Object System.IO.MemoryStream
        $one = New-Object byte[] 1
        $headerEnd = -1
        while ($ms.Length -lt 65536) {
            $n = $stream.Read($one, 0, 1)
            if ($n -le 0) { break }
            $ms.WriteByte($one[0])
            $len = [int]$ms.Length
            if ($len -ge 4) {
                $arr = $ms.GetBuffer()
                if ($arr[$len - 4] -eq 13 -and $arr[$len - 3] -eq 10 -and $arr[$len - 2] -eq 13 -and $arr[$len - 1] -eq 10) {
                    $headerEnd = $len
                    break
                }
            }
        }
        if ($headerEnd -lt 0) { return $null }

        $all = $ms.ToArray()
        $headerBytes = New-Object byte[] ($headerEnd - 4)
        [Array]::Copy($all, 0, $headerBytes, 0, $headerEnd - 4)
        $headerText = [System.Text.Encoding]::ASCII.GetString($headerBytes)
        $lines = $headerText -split "`r`n"
        $parts = $lines[0] -split ' '
        if ($parts.Length -lt 2) { return $null }

        $headers = @{}
        for ($i = 1; $i -lt $lines.Length; $i++) {
            $idx = $lines[$i].IndexOf(':')
            if ($idx -gt 0) {
                $key = $lines[$i].Substring(0, $idx).Trim().ToLowerInvariant()
                $headers[$key] = $lines[$i].Substring($idx + 1).Trim()
            }
        }

        $contentLength = 0
        if ($headers.ContainsKey('content-length')) {
            [int]::TryParse($headers['content-length'], [ref]$contentLength) | Out-Null
        }
        if ($contentLength -lt 0) { $contentLength = 0 }

        # 请求体上限 4MB：防止伪造 Content-Length 让服务端分配巨量内存
        if ($contentLength -gt 4194304) {
            return [pscustomobject]@{
                Method = $parts[0]
                Target = $parts[1]
                Headers = $headers
                Body = $null
                TooLarge = $true
            }
        }

        $body = New-Object byte[] $contentLength
        $read = 0
        while ($read -lt $contentLength) {
            $n = $stream.Read($body, $read, $contentLength - $read)
            if ($n -le 0) { break }
            $read += $n
        }

        return [pscustomobject]@{
            Method = $parts[0]
            Target = $parts[1]
            Headers = $headers
            Body = $body
        }
    }

    function Normalize-Output([string]$s) {
        if ($null -eq $s) { return '' }
        $s = $s -replace "`r`n", "`n"
        $s = $s -replace '(?m)[ \t]+$', ''
        return $s.TrimEnd("`n")
    }

    function Test-TempPathInside([string]$path, [string]$rootPath) {
        $full = [System.IO.Path]::GetFullPath($path)
        $r = [System.IO.Path]::GetFullPath($rootPath)
        if (-not $r.EndsWith([System.IO.Path]::DirectorySeparatorChar)) {
            $r += [System.IO.Path]::DirectorySeparatorChar
        }
        return $full.StartsWith($r, [System.StringComparison]::OrdinalIgnoreCase)
    }

    function Invoke-CompileAndRun($payload) {
        $code = [string]$payload.code
        $tests = @($payload.tests)
        if (-not $code) {
            return [ordered]@{ ok = $false; error = '代码为空'; compile = [ordered]@{ success = $false; output = '代码为空' }; results = @() }
        }
        if ($code.Length -gt 200000) {
            return [ordered]@{ ok = $false; error = '代码过长'; compile = [ordered]@{ success = $false; output = '代码超过 200000 字符限制' }; results = @() }
        }
        if ($tests.Count -gt 20) { $tests = $tests[0..19] }

        $dir = Join-Path ([System.IO.Path]::GetTempPath()) ('cstart_' + [Guid]::NewGuid().ToString('N'))
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        $utf8 = New-Object System.Text.UTF8Encoding($false)
        $src = Join-Path $dir 'main.c'
        $exe = Join-Path $dir 'main.exe'
        $compileOut = Join-Path $dir 'compile.out'
        $compileErr = Join-Path $dir 'compile.err'

        try {
            [System.IO.File]::WriteAllText($src, $code, $utf8)

            $argList = @(
                ('"' + $src + '"'),
                '-o',
                ('"' + $exe + '"'),
                '-std=gnu11',
                '-O0',
                '-Wall',
                '-Wextra',
                '-D__USE_MINGW_ANSI_STDIO=1',
                '-lm'
            )
            $p = Start-Process -FilePath $gcc -ArgumentList $argList -NoNewWindow -PassThru `
                -RedirectStandardOutput $compileOut -RedirectStandardError $compileErr
            $finished = $p.WaitForExit(20000)
            if (-not $finished) {
                try { $p.Kill() } catch { }
                return [ordered]@{
                    ok = $true
                    compile = [ordered]@{ success = $false; output = '编译超时（20 秒）' }
                    results = @()
                }
            }

            $compileText = ''
            if (Test-Path -LiteralPath $compileOut) { $compileText += [System.IO.File]::ReadAllText($compileOut, [System.Text.Encoding]::UTF8) }
            if (Test-Path -LiteralPath $compileErr) { $compileText += [System.IO.File]::ReadAllText($compileErr, [System.Text.Encoding]::UTF8) }
            $compileText = $compileText.Trim()

            if (-not (Test-Path -LiteralPath $exe)) {
                return [ordered]@{
                    ok = $true
                    compile = [ordered]@{ success = $false; output = $(if ($compileText) { $compileText } else { '编译失败，未生成可执行文件' }) }
                    results = @()
                }
            }

            $results = @()
            $budget = [System.Diagnostics.Stopwatch]::StartNew()
            for ($i = 0; $i -lt $tests.Count; $i++) {
                if ($budget.Elapsed.TotalSeconds -gt 15) {
                    # 总运行时长预算用尽：剩余用例不再执行，避免一个死循环题把整站卡住
                    $results += [ordered]@{
                        passed = $false
                        timedOut = $true
                        stdout = ''
                        stderr = '总运行时间超过 15 秒，后续测试用例未执行。请检查是否有死循环或过量输出。'
                        exitCode = $null
                    }
                    break
                }
                $t = $tests[$i]
                $stdin = ''
                $expected = ''
                if ($null -ne $t) {
                    if ($null -ne $t.stdin) { $stdin = [string]$t.stdin }
                    if ($null -ne $t.stdout) { $expected = [string]$t.stdout }
                }
                $inFile = Join-Path $dir ("in_$i.txt")
                [System.IO.File]::WriteAllText($inFile, $stdin, $utf8)

                $timedOut = $false
                $exitCode = $null
                $stdout = ''
                $stderr = ''
                $runErr = ''
                try {
                    $psi = New-Object System.Diagnostics.ProcessStartInfo
                    $psi.FileName = $exe
                    $psi.WorkingDirectory = $dir
                    $psi.UseShellExecute = $false
                    $psi.CreateNoWindow = $true
                    $psi.RedirectStandardInput = $true
                    $psi.RedirectStandardOutput = $true
                    $psi.RedirectStandardError = $true
                    $rp = New-Object System.Diagnostics.Process
                    $rp.StartInfo = $psi
                    [void]$rp.Start()
                    $outTask = $rp.StandardOutput.ReadToEndAsync()
                    $errTask = $rp.StandardError.ReadToEndAsync()
                    if ($stdin) { $rp.StandardInput.Write($stdin); $rp.StandardInput.Flush() }
                    $rp.StandardInput.Close()

                    $done = $rp.WaitForExit(3000)
                    if (-not $done) {
                        $timedOut = $true
                        try { $rp.Kill() } catch { }
                    } else {
                        $rp.Refresh()
                        try { $exitCode = $rp.ExitCode } catch { }
                    }
                    try { [void]$outTask.Wait(300); $stdout = $outTask.Result } catch { }
                    try { [void]$errTask.Wait(300); $stderr = $errTask.Result } catch { }
                } catch {
                    $runErr = $_.Exception.Message
                }
                if ($runErr) { $stderr = ($stderr + "`n" + $runErr).Trim() }

                if ($stdout.Length -gt 20000) { $stdout = $stdout.Substring(0, 20000) + "`n…（输出过长已截断）" }
                if ($stderr.Length -gt 8000) { $stderr = $stderr.Substring(0, 8000) + "`n…（错误输出过长已截断）" }

                # 输出一致且程序正常退出（退出码 0）才算通过；崩溃/非零退出都要提示
                $passed = (-not $timedOut) -and ($exitCode -eq 0) -and ((Normalize-Output $stdout) -eq (Normalize-Output $expected))
                if ((-not $passed) -and (-not $timedOut) -and ($exitCode -ne 0) -and ((Normalize-Output $stdout) -eq (Normalize-Output $expected))) {
                    $stderr = ('程序异常退出（退出码 ' + $exitCode + '）。' + $(if ($stderr) { "`n" + $stderr } else { '' })).Trim()
                }
                $results += [ordered]@{
                    passed = $passed
                    timedOut = $timedOut
                    stdout = $stdout
                    stderr = $stderr
                    exitCode = $exitCode
                }
            }

            return [ordered]@{
                ok = $true
                compile = [ordered]@{ success = $true; output = $compileText }
                results = $results
            }
        } finally {
            try {
                if (Test-Path -LiteralPath $dir) { Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue }
            } catch { }
        }
    }

    function Handle-Request($stream, $req) {
        $method = $req.Method.ToUpperInvariant()
        $target = $req.Target
        $qi = $target.IndexOf('?')
        if ($qi -ge 0) { $target = $target.Substring(0, $qi) }
        try { $path = [Uri]::UnescapeDataString($target) } catch { $path = $target }

        if ($req.TooLarge) {
            Send-Json $stream ([ordered]@{ ok = $false; error = '请求体过大（上限 4MB）' }) 413
            return
        }

        # 只接受本页面发来的请求：挡住其它网页的跨站请求（CSRF）与端口探测
        $reqHost = ''
        if ($req.Headers.ContainsKey('host')) { $reqHost = ([string]$req.Headers['host']).ToLowerInvariant() }
        $reqOrigin = ''
        if ($req.Headers.ContainsKey('origin')) { $reqOrigin = ([string]$req.Headers['origin']).ToLowerInvariant() }
        $okHosts = @(('127.0.0.1:' + $port), ('localhost:' + $port))
        $okOrigins = @(('http://127.0.0.1:' + $port), ('http://localhost:' + $port))
        if ($method -eq 'OPTIONS' -or $path -eq '/api/health' -or $path -eq '/api/run') {
        # 本机模式：Host 只允许 127.0.0.1 / localhost；局域网模式：监听本身就只暴露给内网，静态页面不做 Host 限制
        if (-not $lanMode) {
            if ($okHosts -notcontains $reqHost) {
                Send-Json $stream ([ordered]@{ ok = $false; error = '禁止访问：Host 不是本站地址' }) 403
                return
            }
            if ($reqOrigin -and ($okOrigins -notcontains $reqOrigin)) {
                Send-Json $stream ([ordered]@{ ok = $false; error = '禁止访问：请求来源不是本站' }) 403
                return
            }
        } elseif ($reqOrigin -and $reqHost -and ($reqOrigin -ne ('http://' + $reqHost))) {
            Send-Json $stream ([ordered]@{ ok = $false; error = '禁止访问：请求来源与访问地址不一致' }) 403
            return
        }
        }

        if ($method -eq 'OPTIONS') {
            Send-Bytes $stream 204 'text/plain; charset=utf-8' (New-Object byte[] 0) ''
            return
        }

        if ($path -eq '/api/health') {
            if (-not $gcc) {
                Send-Json $stream ([ordered]@{ ok = $false; reason = '未检测到 gcc，请安装 Dev-C++ 或把 gcc 加入 PATH'; port = $port }) 200
            } else {
                Send-Json $stream ([ordered]@{ ok = $true; gcc = $gcc; gccVersion = $gccVersion; port = $port }) 200
            }
            return
        }

        if ($path -eq '/api/run') {
            if ($method -ne 'POST') {
                Send-Json $stream ([ordered]@{ ok = $false; error = '只支持 POST' }) 405
                return
            }
            $reqType = ''
            if ($req.Headers.ContainsKey('content-type')) { $reqType = ([string]$req.Headers['content-type']).ToLowerInvariant() }
            if ($reqType -notmatch '^application/json') {
                Send-Json $stream ([ordered]@{ ok = $false; error = '只接受 application/json 请求' }) 415
                return
            }
            if (-not $gcc) {
                Send-Json $stream ([ordered]@{ ok = $false; error = '未检测到 gcc' }) 503
                return
            }
            # 局域网模式：判题要在本机执行别人提交的 C 代码，必须先对上访问口令
            if ($lanMode) {
                $reqPin = ''
                if ($req.Headers.ContainsKey('x-cstart-pin')) { $reqPin = [string]$req.Headers['x-cstart-pin'] }
                if (-not $accessPin -or $reqPin -ne $accessPin) {
                    Send-Json $stream ([ordered]@{ ok = $false; error = '需要访问口令（服务窗口里有显示）'; needPin = $true }) 401
                    return
                }
            }
            try {
                $text = [System.Text.Encoding]::UTF8.GetString($req.Body)
                $payload = $text | ConvertFrom-Json
                $result = Invoke-CompileAndRun $payload
                Send-Json $stream $result 200
            } catch {
                Send-Json $stream ([ordered]@{ ok = $false; error = ('请求处理失败：' + $_.Exception.Message) }) 500
            }
            return
        }

        if ($method -ne 'GET' -and $method -ne 'HEAD') {
            Send-Bytes $stream 405 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Method Not Allowed')) ''
            return
        }

        $rel = $path.TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($rel)) { $rel = 'index.html' }
        $rel = $rel.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
        $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))

        if (-not (Test-TempPathInside $full $root)) {
            Send-Bytes $stream 403 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Forbidden')) ''
            return
        }
        if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
            Send-Bytes $stream 404 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Not Found')) ''
            return
        }

        try {
            $bytes = [System.IO.File]::ReadAllBytes($full)
            $ext = [System.IO.Path]::GetExtension($full)
            $mime = Get-MimeType $ext
            if ($method -eq 'HEAD') {
                Send-Bytes $stream 200 $mime (New-Object byte[] 0) ''
            } else {
                Send-Bytes $stream 200 $mime $bytes ''
            }
        } catch {
            Send-Bytes $stream 500 'text/plain; charset=utf-8' ([System.Text.Encoding]::UTF8.GetBytes('Read Error')) ''
        }
    }

    try {
        $client.ReceiveTimeout = 15000
        $stream = $client.GetStream()
        $req = Read-Request $stream
        if ($null -ne $req) { Handle-Request $stream $req }
    } catch {
        Write-Host ('  请求处理异常: ' + $_.Exception.Message) -ForegroundColor DarkYellow
    } finally {
        try { $client.Close() } catch { }
    }
}

# ---------- 启动 ----------
Write-Host ''
Write-Host '  C·START  C 语言学习站' -ForegroundColor Cyan
Write-Host '  --------------------------------' -ForegroundColor DarkGray

$script:Gcc = Find-Gcc
if ($script:Gcc) {
    try {
        $line = (& $script:Gcc --version 2>&1 | Select-Object -First 1)
        $script:GccVersion = [string]$line
        Write-Host ('  判题编译器: ' + $script:GccVersion) -ForegroundColor Green
    } catch {
        $script:GccVersion = 'gcc'
    }
} else {
    Write-Host '  未检测到 gcc：仍可浏览和做题，但编程题无法自动判题。' -ForegroundColor Yellow
    Write-Host '  安装 Dev-C++（自带 MinGW）后重新启动即可。' -ForegroundColor Yellow
}

$bindAddress = [System.Net.IPAddress]::Loopback
if ($Lan) { $bindAddress = [System.Net.IPAddress]::Any }

$listener = $null
$startPort = $Port
for ($tryPort = $startPort; $tryPort -lt $startPort + 30; $tryPort++) {
    try {
        $l = New-Object System.Net.Sockets.TcpListener($bindAddress, $tryPort)
        $l.Start()
        $listener = $l
        $Port = $tryPort
        break
    } catch {
        # 端口已被占用：如果占用者就是本站，直接复用并打开浏览器，避免重复启动
        try {
            $probe = Invoke-WebRequest -Uri ('http://127.0.0.1:' + $tryPort + '/api/health') -UseBasicParsing -TimeoutSec 2
            if ($probe.StatusCode -eq 200) {
                $probeInfo = $probe.Content | ConvertFrom-Json
                if ($probeInfo.ok) {
                    $probeUrl = 'http://127.0.0.1:' + $tryPort + '/'
                    Write-Host ('  C·START 已在运行：' + $probeUrl) -ForegroundColor Cyan
                    Write-Host '  已为你打开浏览器；如需完全重启，请先关闭对应的 C-START 窗口。' -ForegroundColor DarkGray
                    if (-not $NoBrowser) { try { Start-Process $probeUrl } catch { } }
                    exit 0
                }
            }
        } catch { }
        continue
    }
}
if (-not $listener) {
    Write-Host '  无法启动服务：端口被占用或权限不足。' -ForegroundColor Red
    Read-Host '按回车退出'
    exit 1
}

$pool = [runspacefactory]::CreateRunspacePool(1, 8)
$pool.Open()
$workers = New-Object System.Collections.Generic.List[object]

$url = 'http://127.0.0.1:' + $Port + '/'
Write-Host ('  本机地址: ' + $url) -ForegroundColor Cyan
if ($Lan) {
    if (-not $Pin) {
        $Pin = (Get-Random -Minimum 100000 -Maximum 1000000)
    }
    try {
        $ips = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
            Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.PrefixOrigin -ne 'WellKnown' } |
            Select-Object -ExpandProperty IPAddress)
        foreach ($ip in $ips) {
            Write-Host ('  局域网地址: http://' + $ip + ':' + $Port + '/') -ForegroundColor Green
        }
    } catch { }
    Write-Host ('  判题口令: ' + $Pin + '（手机浏览器第一次判题时会提示输入）') -ForegroundColor Yellow
    Write-Host '  首次启动如弹出 Windows 防火墙提示，请勾选“专用网络”并允许访问。' -ForegroundColor DarkGray
}
Write-Host '  关闭本窗口即可停止服务。' -ForegroundColor DarkGray
Write-Host ''

if (-not $NoBrowser) {
    try { Start-Process $url } catch { }
}

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        # 清理已结束的连接，并限制排队数量，避免恶意连接耗尽资源
        for ($i = $workers.Count - 1; $i -ge 0; $i--) {
            $w = $workers[$i]
            if ($w.Async.IsCompleted) {
                try { [void]$w.PS.EndInvoke($w.Async) } catch { }
                $w.PS.Dispose()
                try { $w.Client.Close() } catch { }
                $workers.RemoveAt($i)
            }
        }
        if ($workers.Count -ge 32) {
            try { $client.Close() } catch { }
            continue
        }
        $ps = [powershell]::Create()
        $ps.RunspacePool = $pool
        [void]$ps.AddScript($Worker).AddArgument($client).AddArgument($Root).AddArgument($Port).AddArgument($script:Gcc).AddArgument($script:GccVersion).AddArgument([bool]$Lan).AddArgument([string]$Pin)
        $workers.Add([pscustomobject]@{ PS = $ps; Async = $ps.BeginInvoke(); Client = $client })
    }
} finally {
    try { $listener.Stop() } catch { }
    foreach ($w in $workers) {
        try { $w.PS.Stop() } catch { }
        try { $w.PS.Dispose() } catch { }
        try { $w.Client.Close() } catch { }
    }
    try { $pool.Close() } catch { }
    try { $pool.Dispose() } catch { }
}
