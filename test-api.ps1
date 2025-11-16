# StockPulse API Test Suite
$BaseURL = "http://localhost:3000"
$TestUserId = "test_user_123"

Write-Host "`n========================================"
Write-Host "   StockPulse API Test Suite"
Write-Host "========================================`n"

# Test 1: Health Check
Write-Host "[TEST 1] Health Check"
try {
    $response = Invoke-RestMethod -Uri "$BaseURL/api/health" -Method GET
    Write-Host "[PASS] Status: $($response.status)" -ForegroundColor Green
    Write-Host "       Uptime: $($response.uptime)s`n"
} catch {
    Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
}
Start-Sleep -Seconds 1

# Test 2: Stock Quote - AAPL
Write-Host "[TEST 2] Stock Quote - AAPL"
try {
    $body = @{ userId = $TestUserId; symbol = "AAPL" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$BaseURL/api/commands/stock" -Method POST -Body $body -ContentType "application/json"
    Write-Host "[PASS] Price: `$$($response.data.price)" -ForegroundColor Green
    Write-Host "       Change: $($response.data.changePercent)%`n"
} catch {
    Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
}
Start-Sleep -Seconds 2

# Test 3: Crypto Quote - BTC
Write-Host "[TEST 3] Crypto Quote - BTC"
try {
    $body = @{ userId = $TestUserId; symbol = "BTC" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$BaseURL/api/commands/crypto" -Method POST -Body $body -ContentType "application/json"
    Write-Host "[PASS] Price: `$$($response.data.price)" -ForegroundColor Green
    Write-Host "       24h Change: $($response.data.change24h)%`n"
} catch {
    Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
}
Start-Sleep -Seconds 2

# Test 4: AI Analysis
Write-Host "[TEST 4] AI Analysis - AAPL"
try {
    $body = @{ userId = $TestUserId; symbol = "AAPL" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$BaseURL/api/commands/analyze" -Method POST -Body $body -ContentType "application/json"
    Write-Host "[PASS] Request ID: $($response.requestId)" -ForegroundColor Green
    Write-Host "       Summary: $($response.analysis.summary)"
    Write-Host "       Sentiment: $($response.analysis.sentiment_score)/100`n"
} catch {
    Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
}
Start-Sleep -Seconds 3

# Test 5: Create Alert - BTC
Write-Host "[TEST 5] Create Alert - BTC > 45000"
try {
    $body = @{
        userId = $TestUserId
        symbol = "BTC"
        condition = @{ op = ">"; value = 45000 }
        notifyMethods = @("DM")
    } | ConvertTo-Json -Depth 3
    $response = Invoke-RestMethod -Uri "$BaseURL/api/alerts" -Method POST -Body $body -ContentType "application/json"
    Write-Host "[PASS] Alert ID: $($response.alertId)" -ForegroundColor Green
    $Global:AlertId1 = $response.alertId
} catch {
    Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
}
Start-Sleep -Seconds 1

# Test 6: List Alerts
Write-Host "[TEST 6] List User Alerts"
try {
    $response = Invoke-RestMethod -Uri "$BaseURL/api/alerts?userId=$TestUserId" -Method GET
    Write-Host "[PASS] Total Alerts: $($response.count)" -ForegroundColor Green
    foreach ($alert in $response.alerts) {
        Write-Host "       $($alert.symbol) $($alert.condition.op) $($alert.condition.value)"
    }
    Write-Host ""
} catch {
    Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
}
Start-Sleep -Seconds 1

# Test 7: Delete Alert
if ($Global:AlertId1) {
    Write-Host "[TEST 7] Delete Alert"
    try {
        $response = Invoke-RestMethod -Uri "$BaseURL/api/alerts/$Global:AlertId1" -Method DELETE
        Write-Host "[PASS] $($response.message)" -ForegroundColor Green
        Write-Host ""
    } catch {
        Write-Host "[FAIL] $($_.Exception.Message)`n" -ForegroundColor Red
    }
}

Write-Host "`n========================================`n"
Write-Host "All tests completed!" -ForegroundColor Cyan
Write-Host ""
