# Test Feed Endpoint Script

$baseUrl = "http://localhost:3001"

Write-Host "=== 1. Register User ===" -ForegroundColor Yellow
$registerBody = @{
    email = "test@example.com"
    username = "testuser"
    password = "password123"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
    Write-Host "User created: $($registerResponse.username)" -ForegroundColor Green
} catch {
    Write-Host "User might already exist, trying login..." -ForegroundColor Yellow
}

Write-Host "`n=== 2. Login ===" -ForegroundColor Yellow
$loginBody = @{
    emailOrUsername = "test@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token
Write-Host "Token received!" -ForegroundColor Green

Write-Host "`n=== 3. Test Feed Endpoint ===" -ForegroundColor Yellow
$headers = @{
    Authorization = "Bearer $token"
}

try {
    $feedResponse = Invoke-RestMethod -Uri "$baseUrl/api/feed?page=1&limit=10" -Method Get -Headers $headers
    Write-Host "Feed items: $($feedResponse.Count)" -ForegroundColor Green
    $feedResponse | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    $_.Exception.Response
}

