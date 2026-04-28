      var listId = urlParam("listID");

      /**
       * Extracts a query parameter value from the URL by name.
       * @param {string} name - The name of the query parameter to retrieve.
       * @returns {string|null} The value of the query parameter, or null if not found.
       */
      function urlParam(name) {
        var results = new RegExp("[\\?&]" + name + "=([^&#]*)").exec(window.location.href);
        if (results == null) return null;
        return results[1] || 0;
        
        var urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
      }

      /**
       * Initializes the page by setting the list name and rendering the items table.
       */
      window.onload = function() {
        document.getElementById("listName").value = decodeURIComponent(urlParam("listName"));
        
        document.getElementById("listName").value = urlParam("listName");
        createItemTable();
      };

      /**
       * Updates the list name via a PUT request to the backend API.
       */
      function updateList() {
        var listName = document.getElementById("listName").value;
        var xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function() {
          if (this.readyState === 4) {
            if (this.status === 200 || this.status === 204) {
              document.getElementById("page-message").innerHTML = "List Updated Successfully";
            } else if (this.status === 401) {
              document.getElementById("page-message").innerHTML = "Unauthorized: Please log in.";
            } else {
              document.getElementById("page-message").innerHTML = "Error: " + this.statusText;
            }
          }
        };
        xmlhttp.open("PUT", "/todoapi/lists/" + listId, true);
        xmlhttp.setRequestHeader("Content-type", "application/json");
        xmlhttp.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
        xmlhttp.send(JSON.stringify({ name: listName }));
      }

      /**
       * Prompts the user for confirmation and deletes the current list via a DELETE request.
       */
      function deleteList() {
        if (confirm("Are you sure you want to delete this entire list?")) {
          var xmlhttp = new XMLHttpRequest();
          xmlhttp.onreadystatechange = function() {
            if (this.readyState === 4) {
              if (this.status === 200 || this.status === 204) {
                window.location.assign("todoapp-list.html");
              } else {
                alert("Error deleting list: " + this.statusText);
              }
            }
          };
          xmlhttp.open("DELETE", "/todoapi/lists/" + listId, true);
          xmlhttp.setRequestHeader("Content-type", "application/json");
          xmlhttp.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
          xmlhttp.send();
        }
      }

      /**
       * Fetches the items for the current list and dynamically generates
       * an HTML table to display and manage them.
       */
      function createItemTable() {
        var xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function() {
          if (this.readyState === 4) {
            if (this.status === 200) {
            var myObj = JSON.parse(this.responseText);
            var myItems = myObj.items;

            var tableHTML = 
              '<tr>' +
                '<th>Complete</th>' +
                '<th>Name</th>' +
                '<th>Description</th>' +
                '<th>State</th>' +
                '<th>Action</th>' +
              '</tr>';

            for (var i = 0; i < myItems.length; i++) {
              var item = myItems[i];
              var isChecked = (item.state === 'complete') ? 'checked' : '';
              
              var stateSelect = '<select id="state-' + item.id + '">';
              var states = ["in-progress", "complete", "canceled"];
              for (var j = 0; j < states.length; j++) {
                var selected = (item.state === states[j]) ? 'selected' : '';
                stateSelect += '<option value="' + states[j] + '" ' + selected + '>' + states[j] + '</option>';
              }
              stateSelect += '</select>';
              
              tableHTML += 
                '<tr>' +
                  '<td><input type="checkbox" class="item-checkbox" ' + isChecked + ' onchange="toggleItem(' + item.id + ', this)"></td>' +
                  '<td><input type="text" id="name-' + item.id + '" value="' + item.name + '"></td>' +
                  '<td><input type="text" id="desc-' + item.id + '" value="' + (item.description || "") + '"></td>' +
                  '<td>' + stateSelect + '</td>' +
                  '<td>' +
                    '<button onclick="updateItem(' + item.id + ')">Save</button>' +
                    '<button onclick="deleteItem(' + item.id + ')">Delete</button>' +
                  '</td>' +
                '</tr>';
            }

            tableHTML +=
              '<tr>' +
                '<td><input type="checkbox" id="newItemCheckbox" class="item-checkbox" onchange="toggleNewItemState(this)"></td>' +
                '<td><input type="text" id="newItemName"></td>' +
                '<td><input type="text" id="newItemDesc"></td>' +
                '<td><select id="newItemState">' +
                  '<option value="" selected disabled></option>' +
                  '<option value="in-progress">in-progress</option>' +
                  '<option value="complete">complete</option>' +
                  '<option value="canceled">canceled</option>' +
                '</select></td>' +
                '<td><button onclick="addItem()">Save</button><button onclick="addItem()">Add</button></td>' +
              '</tr>';

            document.getElementById("item-list-table").innerHTML = tableHTML;
            } else {
              console.log("Error loading items: " + this.statusText);
            }
          }
        };
        xmlhttp.open("GET", "/todoapi/lists/" + listId + "/items", true);
        xmlhttp.setRequestHeader("Content-type", "application/json");
        xmlhttp.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
        xmlhttp.send();
      }

      /**
       * Adds a new item to the current list by collecting input data and sending a POST request.
       */
      function addItem() {
        var state = document.getElementById("newItemState").value;
        if (!state) {
          document.getElementById("page-message").innerHTML = "Please select a state for the new item.";
          return;
        }
        var data = {
          name: document.getElementById("newItemName").value,
          description: document.getElementById("newItemDesc").value,
          state: state
        };

        var xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function() {
          if (this.readyState === 4) {
            if (this.status === 201) {
              document.getElementById("page-message").innerHTML = "Item Added Successfully";
              createItemTable();
            } else {
              document.getElementById("page-message").innerHTML = "Error adding item: " + this.statusText;
            }
          }
        };
        xmlhttp.open("POST", "/todoapi/lists/" + listId + "/items", true);
        xmlhttp.setRequestHeader("Content-type", "application/json");
        xmlhttp.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
        xmlhttp.send(JSON.stringify(data));
      }

      /**
       * Updates an existing list item via a PUT request.
       * @param {number|string} itemId - The ID of the item to update.
       */
      function updateItem(itemId) {
        var data = {
          name: document.getElementById("name-" + itemId).value,
          description: document.getElementById("desc-" + itemId).value,
          state: document.getElementById("state-" + itemId).value
        };
        var xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function() {
          if (this.readyState === 4) {
            if (this.status === 200 || this.status === 204) {
              document.getElementById("page-message").innerHTML = "Item Updated Successfully";
              createItemTable();
            } else {
              document.getElementById("page-message").innerHTML = "Error updating item: " + this.statusText;
            }
          }
        };
        xmlhttp.open("PUT", "/todoapi/lists/" + listId + "/items/" + itemId, true);
        xmlhttp.setRequestHeader("Content-type", "application/json");
        xmlhttp.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
        xmlhttp.send(JSON.stringify(data));
      }

      /**
       * Deletes an existing list item via a DELETE request.
       * @param {number|string} itemId - The ID of the item to delete.
       */
      function deleteItem(itemId) {
        var xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function() {
          if (this.readyState === 4) {
            if (this.status === 200 || this.status === 204) {
              document.getElementById("page-message").innerHTML = "Item Deleted Successfully";
              createItemTable();
            } else {
              document.getElementById("page-message").innerHTML = "Error deleting item: " + this.statusText;
            }
          }
        };
        xmlhttp.open("DELETE", "/todoapi/lists/" + listId + "/items/" + itemId, true);
        xmlhttp.setRequestHeader("Authorization", getAuthHeaderWithBearToken());
        xmlhttp.send();
      }

      /**
       * Toggles the state dropdown of an item between 'complete' and 'in-progress' based on a checkbox.
       * @param {number|string} itemId - The ID of the item.
       * @param {HTMLInputElement} cb - The checkbox element.
       */
      function toggleItem(itemId, cb) {
        var stateInput = document.getElementById("state-" + itemId);
        stateInput.value = cb.checked ? "complete" : "in-progress";
      }

      /**
       * Toggles the state dropdown for a *new* item based on a checkbox.
       * @param {HTMLInputElement} cb - The checkbox element.
       */
      function toggleNewItemState(cb) {
        var stateSelect = document.getElementById("newItemState");
        stateSelect.value = cb.checked ? "complete" : "in-progress";
      }
