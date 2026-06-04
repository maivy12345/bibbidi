<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Đăng nhập – Bibbidi Accessories</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f4c81 0%, #0a2d5e 60%, #061a3a 100%);
      font-family: "Inter", "Segoe UI", Arial, sans-serif;
    }
    .login-card {
      background: #fff;
      border-radius: 18px;
      padding: 40px 36px 36px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .login-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 28px;
      justify-content: center;
    }
    .login-brand img {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #e2e8f0;
    }
    .login-brand-name {
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.2;
    }
    .login-brand-sub {
      font-size: 12px;
      color: #64748b;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 6px;
      text-align: center;
    }
    .login-subtitle {
      text-align: center;
      color: #64748b;
      font-size: 13px;
      margin-bottom: 28px;
    }
    .field {
      margin-bottom: 16px;
    }
    label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 6px;
    }
    input[type="email"],
    input[type="password"] {
      width: 100%;
      padding: 10px 14px;
      border: 1.5px solid #e2e8f0;
      border-radius: 9px;
      font-size: 14px;
      color: #0f172a;
      transition: border-color 0.15s;
      outline: none;
      background: #f8fafc;
    }
    input:focus {
      border-color: #2563eb;
      background: #fff;
    }
    .remember-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
    }
    .remember-row input { width: auto; }
    .remember-row label { margin: 0; font-weight: 400; color: #475569; }
    .btn-login {
      width: 100%;
      padding: 12px;
      background: linear-gradient(135deg, #1d4ed8, #2563eb);
      color: #fff;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.15s, transform 0.1s;
      letter-spacing: 0.01em;
    }
    .btn-login:hover { opacity: 0.92; transform: translateY(-1px); }
    .btn-login:active { transform: translateY(0); }
    .error-box {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      border-radius: 9px;
      padding: 10px 14px;
      font-size: 13px;
      margin-bottom: 18px;
    }
    .login-hint {
      text-align: center;
      margin-top: 20px;
      font-size: 12px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="login-card">
    <div class="login-brand">
      <img src="/assets/logo final 1.png" alt="Bibbidi Logo" onerror="this.style.display='none'" />
      <div>
        <div class="login-brand-name">Bibbidi Accessories</div>
        <div class="login-brand-sub">Hệ thống quản lý cửa hàng</div>
      </div>
    </div>

    <h1>Đăng nhập</h1>
    <p class="login-subtitle">Nhập thông tin để vào hệ thống</p>

    @if ($errors->any())
      <div class="error-box">
        @foreach ($errors->all() as $error)
          {{ $error }}
        @endforeach
      </div>
    @endif

    <form method="POST" action="/login">
      @csrf
      <div class="field">
        <label for="email">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          value="{{ old('email') }}"
          placeholder="admin@bibbidi.com"
          required
          autofocus
        />
      </div>
      <div class="field">
        <label for="password">Mật khẩu</label>
        <input
          type="password"
          id="password"
          name="password"
          placeholder="••••••••"
          required
        />
      </div>
      <div class="remember-row">
        <input type="checkbox" id="remember" name="remember" />
        <label for="remember">Ghi nhớ đăng nhập</label>
      </div>
      <button type="submit" class="btn-login">Đăng nhập →</button>
    </form>

    <p class="login-hint">Tài khoản mặc định: admin@bibbidi.com / password123</p>
  </div>
</body>
</html>
