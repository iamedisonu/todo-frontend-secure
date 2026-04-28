whenDocumentIsReady(doAllTheThings);

/**
 * Checks if the document is ready, and if so, executes the callback.
 * Otherwise, it attaches an event listener to wait for the DOMContentLoaded event.
 * @param {Function} callback - The function to call when the document is ready.
 */
function whenDocumentIsReady(callback) {
    if (
        document.readyState === "loading" ||
        document.readyState === "interactive"
    ) {
        document.addEventListener("DOMContentLoaded", callback);
    } else {
        callback();
    }
}

/**
 * Main initialization function to run on page load.
 */
function doAllTheThings() {
    console.log("Doing all the things!!!!!!!");
    setPageHeaderDiv();
}

/**
 * Retrieves the authentication token from localStorage and constructs a Bearer token header.
 * @returns {string} The formatted Authorization header string.
 */
function getAuthHeaderWithBearToken(){
const token = localStorage.getItem("token");
let authHeader = "";

if (token) {
    authHeader = "Bearer " + token;
}

return authHeader;
}

/**
 * Locates the authentication div on the page and triggers the user info setup
 * if the div exists.
 */
function setPageHeaderDiv(){
    console.log("looking for authdiv......");
const authDiv = document.getElementById("auth-div");
console.log("document.getElementById('auth-div')", authDiv);
if(authDiv){
    setUserInfoDiv(authDiv);
}
else{
  console.log("auth-div not found");

}}

/**
 * Fetches current user information from the API and populates the auth div.
 * Redirects to the login page if the user is not authenticated.
 * @param {HTMLElement} authDiv - The DOM element to populate with user info.
 */
function setUserInfoDiv(authDiv){

const xhr = new XMLHttpRequest();
xhr.open("GET", "/todoapi/users");
xhr.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
xhr.onreadystatechange = function() {
if (xhr.readyState === 4) {
    if (xhr.status === 200) {
        const responseJson = JSON.parse(this.responseText);
        const currentUser= responseJson.user;

        let firstName = "";
        let lastName = "";

        if (currentUser.firstName) {
          firstName = currentUser.firstName;
        } else if (currentUser.firstname) {
          firstName = currentUser.firstname;
        }

        if (currentUser.lastName) {
          lastName = currentUser.lastName;
        } else if (currentUser.lastname) {
          lastName = currentUser.lastname;
        }

	        let userString = "Hello, " + firstName + " " + lastName;
	        authDiv.innerHTML = '<span class="user-greeting"></span> <button type="button" class="logout-btn">Logout</button>';
	        var userSpan = authDiv.querySelector(".user-greeting");
	        if (userSpan) userSpan.textContent = userString;
	        var logoutButton = authDiv.querySelector(".logout-btn");
	        if (logoutButton) logoutButton.addEventListener("click", logout);
	    }
    else{
        authDiv.textContent ="not logged in";
        window.location.assign("todo-login.html");
    }
    }
};
xhr.send();}

/**
 * Logs out the current user by sending a request to the logout endpoint,
 * clearing the local storage token, and redirecting to the login page.
 */
function logout() {
    var authHeader = getAuthHeaderWithBearToken();

    var httpLogoutRequest = new XMLHttpRequest();
    httpLogoutRequest.onreadystatechange = function () {
        if (httpLogoutRequest.readyState === 4) {
            localStorage.removeItem("token");
            window.location.assign("todo-login.html");
        }
    };

    httpLogoutRequest.open("POST", "/todoapi/users/logout", true);
    if (authHeader) {
        httpLogoutRequest.setRequestHeader("Authorization", authHeader);
    }
    httpLogoutRequest.send();
}
