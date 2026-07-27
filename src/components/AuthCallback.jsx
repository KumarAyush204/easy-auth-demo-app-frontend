import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const AUTH_EXCHANGE_URL = import.meta.env.VITE_AUTH_EXCHANGE_URL || 'http://localhost:3001/api/handleToken';
const AUTH_CALLBACK_PATH = '/auth/callback';

const readAuthResponse = (location) => {
  console.log("========== STEP 1 ==========");
  console.log("Current URL:", window.location.href);
  console.log("Location Search:", location.search);

  const searchParams = new URLSearchParams(location.search);
  const code = searchParams.get('code');
  const message = searchParams.get('message');

  console.log("Extracted Code:", code);
  console.log("Extracted Message:", message);

  if (message === 'failed') {
    console.log("Authentication failed according to query params");
    return { message: 'failed' };
  }

  if (code && message === 'success') {
    console.log("Returning successful auth response");
    return { code, message };
  }

  if (code) {
    console.log("Returning code without explicit success message");
    return { code, message: message || 'success' };
  }

  console.log("No response data found in URL");
  return null;
};

const exchangeAuthCode = async (code) => {
  console.log("========== STEP 2 ==========");
  console.log("exchangeAuthCode() called");
  console.log("AUTH_EXCHANGE_URL:", AUTH_EXCHANGE_URL);
  console.log("Code:", code);

  try {
    console.log("Sending request to Demo Backend...");

    const response = await fetch(AUTH_EXCHANGE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        code,
        redirectUri: `${window.location.origin}${AUTH_CALLBACK_PATH}`,
      }),
    });

    console.log("Request completed");
    console.log("Response Status:", response.status);
    console.log("Response OK:", response.ok);

    const responseText = await response.text();

    console.log("Raw Response:");
    console.log(responseText);

    let responseBody = null;

    if (responseText) {
      try {
        responseBody = JSON.parse(responseText);
      } catch (err) {
        console.log("Response is not valid JSON");
      }
    }

    console.log("Parsed Response:");
    console.log(responseBody);

    if (!response.ok) {
      throw new Error(
        responseBody?.message || "Backend rejected authorization code"
      );
    }

    if (responseBody?.message === "failed") {
      throw new Error("Authentication failed");
    }

    console.log("Authorization Code exchanged successfully.");
  } catch (err) {
    console.error("exchangeAuthCode() FAILED");
    console.error(err);
    throw err;
  }
};

const AuthCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [status, setStatus] = useState("processing");
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("========== STEP 0 ==========");
    console.log("AuthCallback mounted");

    let isActive = true;
    let timerId = null;

    const processAuthResponse = async () => {
      console.log("========== STEP 3 ==========");
      console.log("processAuthResponse() started");

      try {
        const responseData = readAuthResponse(location);

        console.log("Response Data:");
        console.log(responseData);

        if (!responseData) {
          throw new Error("No response data received from auth service");
        }

        if (responseData.message === "failed") {
          throw new Error("Authentication failed");
        }

        if (!responseData.code) {
          throw new Error("No authorization code received");
        }

        console.log("Calling exchangeAuthCode()...");

        await exchangeAuthCode(responseData.code);

        console.log("Returned successfully from exchangeAuthCode()");

        if (!isActive) {
          console.log("Component unmounted before completion");
          return;
        }

        console.log("Authentication Successful");

        setStatus("success");

        timerId = window.setTimeout(() => {
          console.log("Redirecting to /diary");
          navigate("/diary", { replace: true });
        }, 1200);

      } catch (err) {
        console.error("processAuthResponse() FAILED");
        console.error(err);

        if (!isActive) {
          return;
        }

        setError(err instanceof Error ? err.message : "Authentication failed");
        setStatus("error");
      }
    };

    processAuthResponse();

    return () => {
      console.log("AuthCallback unmounted");

      isActive = false;

      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [location, navigate]);

  return (
    <div className="auth-callback-container">
      {status === "processing" && (
        <div className="callback-message">
          <div className="spinner"></div>
          <p>Processing authentication...</p>
        </div>
      )}

      {status === "success" && (
        <div className="callback-message success">
          <p>✓ Authentication successful!</p>
          <p className="small">Redirecting to your diary...</p>
        </div>
      )}

      {status === "error" && (
        <div className="callback-message error">
          <p>✗ Authentication failed</p>
          <p className="small">{error}</p>

          <button
            onClick={() => navigate("/")}
            className="callback-button"
          >
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
};

export default AuthCallback;