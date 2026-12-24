@echo off
chcp 65001 >nul
setlocal

set "SRC=%~dp0"
set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=%SRC%..\aurelia-laravel"

if not exist "%TARGET%\artisan" (
    echo [ERROR] Could not find a valid Laravel project at: "%TARGET%"
    echo Please create it first:
    echo   composer create-project laravel/laravel aurelia-laravel
    echo Then run:
    echo   install-into-laravel.bat "C:\path\to\aurelia-laravel"
    pause
    exit /b 1
)

echo [1/5] Checking Laravel Sanctum (^^4.0 for Laravel 13)...
findstr /i "laravel/sanctum" "%TARGET%\composer.json" >nul
if errorlevel 1 (
    pushd "%TARGET%"
    call composer require "laravel/sanctum:^4.0" --no-interaction
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to install laravel/sanctum. Check your internet connection or run CMD as Administrator.
        pause
        exit /b 1
    )
    popd
) else (
    echo Sanctum is already listed in composer.json.
)

echo [2/5] Removing conflicting default users/tokens migrations...
if exist "%TARGET%\database\migrations\0001_01_01_000000_create_users_table.php" (
    del /f /q "%TARGET%\database\migrations\0001_01_01_000000_create_users_table.php"
)
for %%F in ("%TARGET%\database\migrations\*_create_personal_access_tokens_table.php") do (
    if exist "%%~fF" del /f /q "%%~fF"
)

echo [3/5] Copying Aurelia backend files...
xcopy /E /I /Y "%SRC%app" "%TARGET%\app" >nul
copy /Y "%SRC%bootstrap\app.php" "%TARGET%\bootstrap\app.php" >nul
if not exist "%TARGET%\config" mkdir "%TARGET%\config"
copy /Y "%SRC%config\cors.php" "%TARGET%\config\cors.php" >nul
copy /Y "%SRC%config\aurelia.php" "%TARGET%\config\aurelia.php" >nul
xcopy /E /I /Y "%SRC%database\migrations" "%TARGET%\database\migrations" >nul
xcopy /E /I /Y "%SRC%database\seeders" "%TARGET%\database\seeders" >nul
copy /Y "%SRC%routes\api.php" "%TARGET%\routes\api.php" >nul

echo [4/5] Checking .env, APP_KEY, drivers, and SQLite file...
if not exist "%TARGET%\.env" (
    copy /Y "%SRC%.env.example" "%TARGET%\.env" >nul
)

pushd "%TARGET%"
findstr /b /c:"APP_KEY=base64:" ".env" >nul
if errorlevel 1 (
    echo Generating APP_KEY...
    call php artisan key:generate --ansi
)

php -r "$f='.env'; if(file_exists($f)){ $c=file_get_contents($f); $n=preg_replace(['/^SESSION_DRIVER=database\s*$/m','/^CACHE_STORE=database\s*$/m','/^QUEUE_CONNECTION=database\s*$/m'],['SESSION_DRIVER=file','CACHE_STORE=file','QUEUE_CONNECTION=sync'],$c); if($n!==$c){ file_put_contents($f,$n); echo 'Updated SESSION_DRIVER, CACHE_STORE, QUEUE_CONNECTION to file/sync in .env'.PHP_EOL; } if(preg_match('/^DB_CONNECTION=sqlite\s*$/m',$n) && !file_exists('database/database.sqlite')){ @mkdir('database',0777,true); touch('database/database.sqlite'); echo 'Created database/database.sqlite'.PHP_EOL; } }"

echo [5/5] Clearing Laravel caches...
call php artisan optimize:clear
popd

echo.
echo Done! Next steps inside "%TARGET%":
echo   1. Check DB_* in .env (SQLite works right away, or set MySQL "aurelia_store")
echo   2. Run: php artisan migrate:fresh --seed
echo   3. Run: php artisan serve --port=8000
echo.
echo Then in the Vue frontend folder add to .env:
echo   VITE_API_BASE_URL="http://127.0.0.1:8000/api"
echo.
pause
