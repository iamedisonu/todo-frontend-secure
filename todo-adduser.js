/**
 * Handles the registration of a new user.
 * Collects form data, validates it, and sends a POST request to create the user.
 */
function addUser() {
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMessageElement = document.getElementById("page-error-message");
    errorMessageElement.textContent = "";

if (!firstName) {
    errorMessageElement.textContent = "First name is required.";
    document.getElementById("firstName").focus();
    return;
}

if (!lastName) {
    errorMessageElement.textContent = "Last name is required.";
    document.getElementById("lastName").focus();
    return;
}

if (!username) {
    errorMessageElement.textContent = "Username is required.";
    document.getElementById("username").focus();
    return;
}

if (!password) {
    errorMessageElement.textContent = "Password is required.";
    document.getElementById("password").focus();
    return;
}
const userData = {
    firstName: firstName,
    lastName: lastName,
    username: username,
    password: password
};

const xhr = new XMLHttpRequest();
xhr.open("POST", "/todoapi/users");
xhr.setRequestHeader("Content-Type", "application/json");
xhr.onreadystatechange = function() {
if (xhr.readyState === 4) {
    if (xhr.status === 201) {
        const responseJson = JSON.parse(this.responseText);
        const token = responseJson.token;
        localStorage.setItem("token", token);
        console.log("User created and logged in successfully");

        window.location.href = "todoapp-list.html";
    } else {
        const responseJson = JSON.parse(this.responseText);
        const errorMessage = ""
            + this.status
            + " - " + this.statusText
            + ": " + responseJson.message;

        console.log(errorMessage);
        errorMessageElement.textContent = errorMessage;
    }
}

};
xhr.send(JSON.stringify(userData));
}