Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$repoRoot = Split-Path -Parent $PSScriptRoot
$form = New-Object System.Windows.Forms.Form
$form.Text = 'T2UH | Tải đề lên GitHub'
$form.Size = New-Object System.Drawing.Size(660,620)
$form.StartPosition = 'CenterScreen'
$form.BackColor = [System.Drawing.Color]::FromArgb(250,247,247)
$form.Font = New-Object System.Drawing.Font('Segoe UI',11)
$form.MinimumSize = New-Object System.Drawing.Size(660,620)
function Add-Control($control, $x, $y, $w, $h) {
    $control.Location = New-Object System.Drawing.Point($x,$y)
    $control.Size = New-Object System.Drawing.Size($w,$h)
    $form.Controls.Add($control)
}
function Make-Label($text, $x, $y, $w, $h) {
    $label = New-Object System.Windows.Forms.Label
    $label.Text = $text
    Add-Control $label $x $y $w $h
    return $label
}
$heading = Make-Label 'T2UH Studio' 24 16 570 40
$heading.Font = New-Object System.Drawing.Font('Segoe UI',23,[System.Drawing.FontStyle]::Bold)
$heading.ForeColor = [System.Drawing.Color]::FromArgb(180,35,53)
$null = Make-Label 'Thêm đề vào repo và đồng bộ GitHub' 26 57 575 26
$null = Make-Label 'Tệp JSON' 26 96 200 24
$fileBox = New-Object System.Windows.Forms.TextBox
$fileBox.ReadOnly = $true
Add-Control $fileBox 26 122 468 30
$browse = New-Object System.Windows.Forms.Button
$browse.Text = 'Chọn tệp'
Add-Control $browse 504 120 120 34
$null = Make-Label 'Tên đề hiển thị' 26 163 250 24
$titleBox = New-Object System.Windows.Forms.TextBox
Add-Control $titleBox 26 189 598 30
$null = Make-Label 'Kỳ thi' 26 231 190 24
$examBox = New-Object System.Windows.Forms.ComboBox
$examBox.DropDownStyle = 'DropDownList'
$examBox.Items.AddRange(@('TSA','HSA','THPTQG'))
$examBox.SelectedIndex = 0
Add-Control $examBox 26 257 185 32
$null = Make-Label 'Chế độ' 225 231 170 24
$modeBox = New-Object System.Windows.Forms.ComboBox
$modeBox.DropDownStyle = 'DropDownList'
$modeBox.Items.AddRange(@('Luyện một phần','Bộ luyện','Đề full'))
$modeBox.SelectedIndex = 0
Add-Control $modeBox 225 257 185 32
$null = Make-Label 'Phần thi / chủ đề' 26 302 300 24
$subjectBox = New-Object System.Windows.Forms.ComboBox
$subjectBox.DropDownStyle = 'DropDownList'
Add-Control $subjectBox 26 328 598 32
function Update-Subjects {
    $subjectBox.Items.Clear()
    if ($modeBox.SelectedIndex -eq 2 -and $examBox.SelectedItem.ToString() -ne 'THPTQG') {
        $subjectBox.Items.Add('Đủ các phần') | Out-Null
    } else {
        switch ($examBox.SelectedItem.ToString()) {
            'TSA' { $subjectBox.Items.AddRange(@('Tư duy toán học','Tư duy đọc hiểu','Tư duy khoa học')) }
            'HSA' { $subjectBox.Items.AddRange(@('Định lượng','Định tính','Khoa học / Tiếng Anh')) }
            'THPTQG' { $subjectBox.Items.Add('Toán') | Out-Null }
        }
    }
    $subjectBox.SelectedIndex = 0
}
$examBox.Add_SelectedIndexChanged({ Update-Subjects })
$modeBox.Add_SelectedIndexChanged({ Update-Subjects })
Update-Subjects
$upload = New-Object System.Windows.Forms.Button
$upload.Text = 'Tải lên GitHub'
$upload.BackColor = [System.Drawing.Color]::FromArgb(180,35,53)
$upload.ForeColor = [System.Drawing.Color]::White
$upload.FlatStyle = 'Flat'
Add-Control $upload 26 376 598 42
$log = New-Object System.Windows.Forms.TextBox
$log.Multiline = $true
$log.ReadOnly = $true
$log.ScrollBars = 'Vertical'
$log.BackColor = [System.Drawing.Color]::White
Add-Control $log 26 431 598 132
$log.Text = "Repo: $repoRoot`r`nChọn JSON chứa một đề để bắt đầu."
$browse.Add_Click({
    $dialog = New-Object System.Windows.Forms.OpenFileDialog
    $dialog.Filter = 'JSON (*.json)|*.json'
    if ($dialog.ShowDialog() -eq 'OK') {
        $fileBox.Text = $dialog.FileName
        if (-not $titleBox.Text) { $titleBox.Text = [System.IO.Path]::GetFileNameWithoutExtension($dialog.FileName) }
    }
    $dialog.Dispose()
})
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 500
$script:worker = $null
$script:jobPath = $null
$timer.Add_Tick({
    if ($null -ne $script:worker -and $script:worker.HasExited) {
        $timer.Stop()
        $outText = $script:stdoutTask.Result
        $errText = $script:stderrTask.Result
        $log.AppendText("`r`n$outText`r`n$errText")
        if ($script:worker.ExitCode -eq 0) { $log.AppendText("`r`nHoàn tất. Vercel sẽ nhận commit mới.") }
        else { $log.AppendText("`r`nCó lỗi. Xem thông báo phía trên.") }
        $script:worker.Dispose()
        $script:worker = $null
        if ($script:jobPath -and (Test-Path -LiteralPath $script:jobPath)) { Remove-Item -LiteralPath $script:jobPath }
        $upload.Enabled = $true
        $browse.Enabled = $true
    }
})
$upload.Add_Click({
    if (-not (Test-Path -LiteralPath $fileBox.Text -PathType Leaf) -or [string]::IsNullOrWhiteSpace($titleBox.Text)) {
        [System.Windows.Forms.MessageBox]::Show('Chọn tệp JSON và nhập tên đề.','T2UH') | Out-Null
        return
    }
    $message = "Thêm đề '$($titleBox.Text)' vào nhánh main, commit và push lên origin?"
    if ([System.Windows.Forms.MessageBox]::Show($message,'Xác nhận tải lên','YesNo','Question') -ne 'Yes') { return }
    try {
        $mode = @('section','practice','full')[$modeBox.SelectedIndex]
        $job = @{file=$fileBox.Text;title=$titleBox.Text;exam=$examBox.SelectedItem.ToString();subject=$subjectBox.SelectedItem.ToString();mode=$mode}
        $script:jobPath = [System.IO.Path]::GetTempFileName()
        [System.IO.File]::WriteAllText($script:jobPath, ($job | ConvertTo-Json -Compress), (New-Object System.Text.UTF8Encoding($false)))
        $info = New-Object System.Diagnostics.ProcessStartInfo
        $info.FileName = 'node'
        $info.Arguments = '"'+(Join-Path $PSScriptRoot 'publish-exam.mjs')+'" "'+$script:jobPath+'"'
        $info.WorkingDirectory = $repoRoot
        $info.UseShellExecute = $false
        $info.CreateNoWindow = $true
        $info.RedirectStandardOutput = $true
        $info.RedirectStandardError = $true
        $info.StandardOutputEncoding = [System.Text.Encoding]::UTF8
        $info.StandardErrorEncoding = [System.Text.Encoding]::UTF8
        $script:worker = [System.Diagnostics.Process]::Start($info)
        $script:stdoutTask = $script:worker.StandardOutput.ReadToEndAsync()
        $script:stderrTask = $script:worker.StandardError.ReadToEndAsync()
        $upload.Enabled = $false
        $browse.Enabled = $false
        $log.Text = 'Đang kiểm tra, commit và push. Nếu Git Credential Manager mở trình duyệt, hãy đăng nhập tại đó.'
        $timer.Start()
    } catch { $log.Text = $_.Exception.Message; $upload.Enabled = $true }
})
$form.Add_FormClosing({ param($sender,$eventArgs) if ($null -ne $script:worker -and -not $script:worker.HasExited) { $eventArgs.Cancel = $true } })
[System.Windows.Forms.Application]::Run($form)

