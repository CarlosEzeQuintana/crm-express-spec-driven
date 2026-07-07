loadCustomer();

function loadCustomer() {
    return fetch(`${API_BASE}/customers`)
        .then(response => response.json())
        .then(data => {

            let tableRow = `
                <caption>2025 Customers</caption>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Address</th>
            <th>Salary</th>
        </tr>`;

            let customertable = document.getElementById("tblCustomer");
            data.forEach(customer => {
                tableRow += `
                <tr onclick="fillForm(this)">
                    <td>${customer.id}</td>
                        <td>${customer.name}</td>
                        <td>${customer.address}</td>
                        <td>${customer.salary}</td>
                    </tr>`;
            });
            customertable.innerHTML = tableRow;
        })
}

function fillForm(row) {
    document.getElementById("txtId").value = row.cells[0].innerHTML;
    document.getElementById("txtName").value = row.cells[1].innerHTML;
    document.getElementById("txtAddress").value = row.cells[2].innerHTML;
    document.getElementById("txtSalary").value = row.cells[3].innerHTML;
}
