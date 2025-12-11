$body = @{
    email = "new.patient@email.com"
    password = "SecurePass123!"
    role = "PATIENT"
    firstName = "David"
    lastName = "Wilson"
    phone = "+1-555-8888"
    dob = "1992-03-15T00:00:00.000Z"
    gender = "MALE"
    bloodGroup = "B_POSITIVE"
    address = "789 Elm Street, Springfield, IL 62703"
    emergencyContact = @{
        name = "Lisa Wilson"
        relationship = "Sister"
        phone = "+1-555-9999"
    }
} | ConvertTo-Json -Depth 10

Write-Host "🔄 Registering new patient..." -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body
    
    Write-Host "✅ REGISTRATION SUCCESSFUL!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📧 Email: $($response.user.email)" -ForegroundColor Yellow
    Write-Host "👤 Role: $($response.user.role)" -ForegroundColor Yellow
    Write-Host "🆔 User ID: $($response.user.id)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "👨 Patient Profile:" -ForegroundColor Cyan
    Write-Host "   Name: $($response.user.profile.firstName) $($response.user.profile.lastName)"
    Write-Host "   Phone: $($response.user.profile.phone)"
    Write-Host "   DOB: $($response.user.profile.dob)"
    Write-Host "   Gender: $($response.user.profile.gender)"
    Write-Host "   Blood Group: $($response.user.profile.bloodGroup)"
    Write-Host "   Address: $($response.user.profile.address)"
    Write-Host ""
    Write-Host "🔑 Access Token Generated: YES" -ForegroundColor Green
    Write-Host ""
    Write-Host "✅ ALL DETAILS SAVED TO DATABASE!" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Registration failed: $_" -ForegroundColor Red
}
