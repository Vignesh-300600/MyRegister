import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

const SERVICE_SPECIFICID = "2bee47f2-b417-41cb-b77c-e9be04d221d9";
const API_KEY = "d2ab6822-7c8b-42e7-852f-34603cff7742";

export default function Register() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [allowAccess, setAllowAccess] = useState(false);
  const [widgetReference, setWidgetReference] = useState(null);

  // 🔹 Init NapID
  useEffect(() => {
    const napidOnLoad = () => {
      if (!window.napid) return;

      const widget = window.napid.init("napid-app", {
        apiKey: API_KEY,
        serviceSpecificId: SERVICE_SPECIFICID,
        containerId: "napid-app",
        callback: (data) => {
          console.log("NapID Response:", data);
          if (data?.response === "verified") {
            setAllowAccess(true);
          }
        },
      });

      setWidgetReference(widget);
    };

    window.napidOnLoad = napidOnLoad;

    if (window.napid?.ready) {
      napidOnLoad();
    }
  }, []);

  // 🔹 Send userId to NapID
  useEffect(() => {
    if (widgetReference && userId) {
      widgetReference.setData({ userId });
    }
  }, [widgetReference, userId]);

  // 🔹 Submit + API Call
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!allowAccess) {
      alert("Please complete NapID verification");
      return;
    }

    try {
      const response = await fetch(
        "https://napidvisadashboard.callbind.co.in/bob/2falogin/v1/transaction/logincheck",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userId,
            password: password,
          }),
        }
      );

      const result = await response.json();
      console.log("Login API Response:", result);

      // ✅ If API returns true
      if (result.isSuccess === true) {
  navigate("/success");
} else {
  alert(result.message || "Invalid credentials");
}

    } catch (error) {
      console.error("Error:", error);
      alert("Server error");
    }
  };

  return (
    <>
      <header className="p-3 bg-dark text-white">
        <h4 className="text-center mb-0">Blog</h4>
      </header>

      <div className="container">
        <div className="row justify-content-center align-items-center min-vh-100">
          <div className="col-12">
            <div className="card register-card p-4">
              <h4 className="text-center mb-4">Login</h4>

              <form onSubmit={handleSubmit}>
                <input
                  className="form-control mb-3"
                  placeholder="User ID"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                />

                <input
                  className="form-control mb-3"
                  placeholder="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                {/* NapID Widget */}
                <div className="napid-wrapper mb-3">
                  <div id="napid-app"></div>
                </div>

                {!allowAccess && (
                  <p style={{ color: "red" }}>
                    Complete verification to enable Login
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={!allowAccess}
                >
                  Login
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
