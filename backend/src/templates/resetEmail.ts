
export function resetPasswordTemplate({
  firstName,
  resetLink,
}: {
  firstName: string;
  resetLink: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    /* keep your global email styles here */
  </style>
</head>

<body>
  <div class="container">

    <div class="header">
      <h2>Password Reset Request</h2>
    </div>

    <div class="content">

      <p>Hello <strong>${firstName}</strong>,</p>

      <p>
        We received a request to reset your password.
        Click the button below to continue.
      </p>

      <div style="text-align:center; margin:20px 0;">
        <a href="${resetLink}"
          style="
            display:inline-block;
            padding:12px 20px;
            background:#2563eb;
            color:#fff;
            text-decoration:none;
            border-radius:6px;
            font-weight:bold;
          ">
          Reset Password
        </a>
      </div>

      <p style="font-size:13px; color:#6b7280;">
        If you did not request this, you can ignore this email.
      </p>

    </div>

    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} CSEC Bootcamp System</p>
    </div>

  </div>
</body>
</html>
`;
}