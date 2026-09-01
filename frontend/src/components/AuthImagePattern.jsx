const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 24px" }}>
      <div style={{ width: "100%", maxWidth: "520px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
          <div style={{ width: "36px", height: "36px", border: "1px solid #2b3747", borderRadius: "8px" }} />
          <div>
            <div style={{ fontSize: "16px", fontWeight: 600, color: "#f3f4f6" }}>Tap Messenger</div>
            <div style={{ fontSize: "14px", color: "#9aa8b8" }}>Active now</div>
          </div>
        </div>

        <div style={{ marginBottom: "18px", color: "#f3f4f6", fontSize: "22px", fontWeight: 600 }}>
          Hey there! Welcome to Tap.
        </div>

        <div style={{ marginBottom: "18px", color: "#111827", background: "#e5e7eb", borderRadius: "18px", padding: "18px 20px", fontSize: "18px", width: "fit-content" }}>
          Realtime chat powered by Socket.io.
        </div>

        <div style={{ display: "flex", gap: "12px", marginBottom: "28px", flexWrap: "wrap" }}>
          <span style={{ border: "1px solid #2b3747", borderRadius: "999px", padding: "6px 12px", color: "#dfe7f5", fontSize: "14px" }}>Fast</span>
          <span style={{ border: "1px solid #2b3747", borderRadius: "999px", padding: "6px 12px", color: "#dfe7f5", fontSize: "14px" }}>Secure</span>
          <span style={{ border: "1px solid #2b3747", borderRadius: "999px", padding: "6px 12px", color: "#dfe7f5", fontSize: "14px" }}>Simple</span>
        </div>

        <div style={{ color: "#f3f4f6", fontSize: "32px", fontWeight: 700, marginBottom: "10px" }}>{title}</div>
        <div style={{ color: "#9aa8b8", fontSize: "20px", lineHeight: 1.5 }}>{subtitle}</div>
      </div>
    </div>
  );
};

export default AuthImagePattern;
