param(
    [Parameter(Mandatory=$true)]
    [string]$imagePath
)

# --- Проверка перед запуском ---
if (-not (Test-Path $imagePath)) {
    Write-Error "Изображение не найдено по пути: $imagePath"
    exit 1
}

# --- Метод установки обоев: SystemParametersInfo + Обновление --- 
try {
    Write-Host "[PowerShell] Установка обоев через SystemParametersInfo..."

    # Загружаем WinAPI для SystemParametersInfo
    Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinAPI {
    [DllImport("user32.dll", CharSet=CharSet.Auto)]
    public static extern int SystemParametersInfo(int uAction, int uParam, string lpvParam, int fuWinIni);
    
    [DllImport("user32.dll")]
    public static extern bool SendNotifyMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
    
    // SHChangeNotify для принудительного обновления Shell
    [DllImport("shell32.dll", CharSet=CharSet.Auto)]
    public static extern void SHChangeNotify(uint wEventId, uint uFlags, IntPtr dwItem1, IntPtr dwItem2);
}
"@

    # Установка обоев (SPI_SETDESKWALLPAPER = 20, SPIF_UPDATEINIFILE = 0x01, SPIF_SENDCHANGE = 0x02)
    $result = [WinAPI]::SystemParametersInfo(20, 0, $imagePath, 0x01 -bor 0x02)
    
    if ($result -ne 0) {
        Write-Host "[PowerShell] Успешно установлено через SystemParametersInfo."
        Start-Sleep -Milliseconds 200 # Небольшая задержка

        # Отправляем сообщение об изменении всем окнам
        $HWND_BROADCAST = [IntPtr]0xFFFF
        $WM_SETTINGCHANGE = 0x001A
        [WinAPI]::SendNotifyMessage($HWND_BROADCAST, $WM_SETTINGCHANGE, [IntPtr]::Zero, [IntPtr]::Zero)
        Write-Host "[PowerShell] Отправлено сообщение об изменении настроек."
        
        Start-Sleep -Milliseconds 200 # Еще задержка

        # Принудительное обновление Shell (SHChangeNotify)
        $SHCNE_ASSOCCHANGED = 0x08000000 # Означает, что изменились ассоциации файлов
        $SHCNF_IDLIST       = 0x0000 # SHChangeNotifyFlags.SHCNF_IDLIST
        [WinAPI]::SHChangeNotify($SHCNE_ASSOCCHANGED, $SHCNF_IDLIST, [IntPtr]::Zero, [IntPtr]::Zero)
        Write-Host "[PowerShell] Вызвано SHChangeNotify для обновления Shell."

        # --- ЯДЕРНЫЙ ВАРИАНТ: Перезапуск Explorer (если ничего не помогает) ---
        Write-Host "[PowerShell] Пытаемся обновить без перезапуска Explorer..."
        # Только если это действительно нужно
        $isWindows10Plus = $([Environment]::OSVersion.Version).Major -ge 10
        if ($isWindows10Plus) {
            Write-Host "[PowerShell] Пропускаем перезапуск Explorer на Windows 10+", 
            Write-Host "[PowerShell] Если обои не обновились, попробуйте перезапустить Explorer вручную."
        } else {
            Write-Host "[PowerShell] Перезапускаем Explorer (Windows 7/8)..."
            Stop-Process -Name explorer -Force -ErrorAction SilentlyContinue
            Start-Sleep -Milliseconds 500
            Start-Process explorer
            Write-Host "[PowerShell] Explorer перезапущен."
        }

    } else {
        Write-Error "[PowerShell] Ошибка SystemParametersInfo: возможно, отказано в доступе."
        exit 1
    }

} catch {
    Write-Error "[PowerShell] Неустранимая ошибка при установке обоев: $_"
    exit 1
}
