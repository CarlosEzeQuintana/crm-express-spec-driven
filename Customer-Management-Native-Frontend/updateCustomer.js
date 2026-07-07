function updateCustomer() {

    let id = document.getElementById("txtId").value;
    let name = document.getElementById("txtName").value;
    let address = document.getElementById("txtAddress").value;
    let salary = document.getElementById("txtSalary").value;

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    const raw = JSON.stringify({
      "name": name,
      "address": address,
      "salary": salary
    });

    const requestOptions = {
      method: "PUT",
      headers: myHeaders,
      body: raw,
    };

    fetch(`${API_BASE}/customers/${id}`, requestOptions)
      .then((response) => response.json())
      .then((result) => console.log(result))
      .catch((error) => console.error(error));
}

loadCustomer();
