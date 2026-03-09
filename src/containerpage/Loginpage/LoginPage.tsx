import { useState } from "react";
import useToaster from "../../Admin/AdminComponents/Toaster/useToaster";
import { useLoginMutation } from "../../Query/Slice/Login/LoginSlice";
import { useNavigate } from "react-router-dom";


export const LoginPage = () => {
  const { handleToast } = useToaster();
  const [login, { isLoading }] = useLoginMutation();

  const [form, setForm] = useState({
    Email: "",
    Password: "",
  });
const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.Email || !form.Password) {
      return handleToast("error", "Please fill in all fields");
    }

    try {
      const result = await login(form).unwrap();

      if (result.statusCode === 200 && result.data) {
        localStorage.setItem("authToken", result.data.acessToken);
        localStorage.setItem("refreshToken", result.data.refreshToken);
        handleToast("success", result.message || "Login successful");
        navigate("/")
      } else {
        handleToast("error", result.message || "Login failed");
      }
    } catch (error: any) {
      if (error?.data?.message) {
        return handleToast("error", error.data.message);
      }
      handleToast("error", "An error occurred while logging in");
    }
  };

  return (
    <div style={styles.page}>
      <form style={styles.card} onSubmit={handleSubmit}>
        <h2 style={styles.title}>Admin Login</h2>
        <p style={styles.subtitle}>Sign in to your account</p>

        <div style={styles.field}>
          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="text"
            name="Email"
            placeholder="Enter your email"
            value={form.Email}
            onChange={handleChange}
            autoComplete="email"
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Password</label>
          <div style={styles.passwordWrapper}>
            <input
              style={{ ...styles.input, paddingRight: "3rem" }}
              type={showPassword ? "text" : "password"}
              name="Password"
              placeholder="Enter your password"
              value={form.Password}
              onChange={handleChange}
              autoComplete="current-password"
            />
            <span
              style={styles.eyeToggle}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "🙈" : "👁️"}
            </span>
          </div>
        </div>

        <button style={styles.button} type="submit" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
  },
  card: {
    background: "#fff",
    borderRadius: "1rem",
    padding: "2.5rem 2rem",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    display: "flex",
    flexDirection: "column",
    gap: "1.2rem",
  },
  title: {
    margin: 0,
    fontSize: "1.8rem",
    fontWeight: 700,
    color: "#1a1a2e",
    textAlign: "center",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.9rem",
    color: "#888",
    textAlign: "center",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#333",
  },
  input: {
    padding: "0.75rem 1rem",
    borderRadius: "0.5rem",
    border: "1.5px solid #e0e0e0",
    fontSize: "0.95rem",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  passwordWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  eyeToggle: {
    position: "absolute",
    right: "0.75rem",
    cursor: "pointer",
    fontSize: "1rem",
    userSelect: "none",
  },
  button: {
    padding: "0.85rem",
    borderRadius: "0.5rem",
    border: "none",
    background: "linear-gradient(135deg, #0f3460, #16213e)",
    color: "#fff",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
    marginTop: "0.5rem",
    transition: "opacity 0.2s",
  },
};