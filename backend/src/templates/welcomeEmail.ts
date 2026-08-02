import type { SendWelcomeEmailInput } from "../types/mail.types";
export function welcomeEmailTemplate({
  email,
  firstName,
  lastName,
  username,
  randomPassword,
}: SendWelcomeEmailInput) {
  return `
<!DOCTYPE html>
<html>
<head>
<style>
  /* keep your CSS exactly as-is */
</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">CSEC</div>
      <h1>Welcome to Bootcamp Management System</h1>
      <p>Your account has been created successfully</p>
    </div>

    <div class="content">
      <p class="greeting">Hello <strong>${firstName} ${lastName}</strong>,</p>

      <p>Your account has been created in the <strong>CSEC Bootcamp Management System</strong>.</p>

      <div class="credentials-box">
        <h3>🔐 Your Login Credentials</h3>

        <div class="credential-item">
          <span class="credential-label">Email Address</span>
          <span class="credential-value">${email}</span>
        </div>

        <div class="credential-item">
          <span class="credential-label">Username</span>
          <span class="credential-value">${username}</span>
        </div>

        <div class="credential-item">
          <span class="credential-label">Temporary Password</span>
          <span class="credential-value">${randomPassword}</span>
        </div>
      </div>

      <div class="warning">
        <strong>⚠️ Important Security Notice</strong>
        <p>Please change your password immediately after first login.</p>
      </div>
    </div>

    <div class="footer">
      <div class="csec-badge">CSEC Bootcamp System</div>
      <p>&copy; ${new Date().getFullYear()}</p>
    </div>
  </div>
</body>
</html>
`;
}
