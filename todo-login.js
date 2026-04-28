/**
 * Handles the user login process.
 * Retrieves credentials from the form, validates them, and sends a Basic Auth
 * request to the backend. On success, stores the JWT token and redirects.
 */
function loginUser() {
  var usernameInput = document.getElementById("username");
  var passwordInput = document.getElementById("password");

  var username = "";
  if (usernameInput) {
    username = usernameInput.value.trim();
  }

  var password = "";
  if (passwordInput) {
    password = passwordInput.value.trim();
  }

  if (!username) {
    displayError("Username is required.");
    if (usernameInput) usernameInput.focus();
    return;
  }

  if (!password) {
    displayError("Password is required.");
    if (passwordInput) passwordInput.focus();
    return;
  }

  try {
    var xhr = new XMLHttpRequest();
    xhr.open("POST", "/todoapi/users/login", true);

    xhr.setRequestHeader("Authorization", "Basic " + btoa(username + ":" + password));

    xhr.onreadystatechange = function () {
      if (xhr.readyState === 4 && xhr.status === 200) {
        var token = JSON.parse(this.responseText).token;
        localStorage.setItem("token", token);
        console.log("Login successful");

        window.location.href = "todoapp-list.html";
      } else if (xhr.readyState === 4) {
        var responseJson = {};
        try {
          responseJson = JSON.parse(this.responseText);
        } catch (e) {
          responseJson = { message: this.responseText };
        }

        var errorMessage =
          "" +
          this.status +
          " - " +
          this.statusText +
          ": " +
          (responseJson.message || "");

        displayError(errorMessage);
        console.log(errorMessage);
      }
    };

    xhr.send();
  } catch (error) {
    console.error("Error during login:", error);
    displayError("An error occurred. Please try again.");
  }
}

/**
 * Displays an error message on the page.
 * @param {string} message - The error message to display.
 */
function displayError(message) {
  const errorMessageElement = document.getElementById("page-error-message");
  errorMessageElement.textContent = message;
  errorMessageElement.style.display = "block";
}
