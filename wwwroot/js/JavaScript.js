$(function () {
    var empModal = new bootstrap.Modal(document.getElementById('empModal'));
    loadEmployees();

    $('#btnAdd').click(function () {
        clearForm();
        $('#modalTitle').text('Add Employee');
        empModal.show();
    });

    $('#modalClose, #cancelBtn').click(function () {  
        empModal.hide();
    });

    $('#saveBtn').click(function (e) {
        e.preventDefault();

        $('#nameError, #salaryError').text('').hide();   // clear errors

        var id = parseInt($('#empId').val() || 0);
        var name = $('#empName').val().trim();
        var dept = $('#empDept').val().trim();
        var salary = parseFloat($('#empSalary').val());

        var valid = true;                                 // validation
        if (!name) {
            $('#nameError').text('Name is required').show();
            valid = false;
        }
        if (isNaN(salary) || salary <= 0) {
            $('#salaryError').text('Salary should be greater than 0').show();
            valid = false;
        }
        if (!valid) return;

        var employeeData = { Id: id, Name: name, Department: dept, Salary: salary };

        if (id === 0) {
            $.ajax({
                url: '/Employees/Add',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(employeeData),
                success: function () {
                    empModal.hide();
                    loadEmployees();
                },
                error: function () {
                    alert('Error adding employee');
                }
            });
        } else {
            $.ajax({
                url: '/Employees/Edit',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(employeeData),
                success: function () {
                    empModal.hide();
                    loadEmployees();
                },
                error: function () {
                    alert('Error updating employee');
                }
            });
        }
    });

    $('#searchInput').on('input', function () {
        var keyword = $(this).val();
        $.getJSON('/Employees/Search', { keyword: keyword }, function (data) {
            renderTable(data);
        });
    });

    function loadEmployees() {
        $.getJSON('/Employees/GetAll', function (data) {
            renderTable(data);
        });
    }

    function renderTable(data) {
        var tbody = $('#employeesTable tbody');
        tbody.empty();
        var total = 0;

        data.forEach(function (emp) {
            total += parseFloat(emp.salary || emp.Salary || 0);

            var row = $('<tr>');
            row.append($('<td>').text(emp.id ?? emp.Id));
            row.append($('<td>').text(emp.name ?? emp.Name));
            row.append($('<td>').text(emp.department ?? emp.Department));
            row.append($('<td>').text((emp.salary ?? emp.Salary).toFixed(2)));

            var actions = $('<td>');
            var editBtn = $('<button class="btn btn-sm btn-warning me-1">Edit</button>').click(function () {
                fillForm(emp);
                $('#modalTitle').text('Edit Employee');
                empModal.show();
            });
            var delBtn = $('<button class="btn btn-sm btn-danger">Delete</button>').click(function () {
                if (confirm('Are you sure to delete?')) {
                    $.post('/Employees/Delete', { id: emp.id ?? emp.Id }, function () {
                        loadEmployees();
                    }).fail(function () {
                        alert('Delete failed');
                    });
                }
            });
            actions.append(editBtn, delBtn);
            row.append(actions);

            tbody.append(row);
        });

        $('#totalSalary').text(total.toFixed(2));
    }

    function clearForm() {   
        $('#empId').val(0);
        $('#empName').val('');
        $('#empDept').val('');
        $('#empSalary').val('');
        $('#nameError, #salaryError').text('').hide();
    }
    function fillForm(emp) {    
        $('#empId').val(emp.id ?? emp.Id);
        $('#empName').val(emp.name ?? emp.Name);
        $('#empDept').val(emp.department ?? emp.Department);
        $('#empSalary').val(emp.salary ?? emp.Salary);
    }
});
