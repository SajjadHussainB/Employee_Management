using EmployeeManagement.Models;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.Controllers
{
    public class EmployeesController : Controller
    {
        private static List<Employee> employeeList = new List<Employee>();
        private static int nextEmployeeId = 1;

        public IActionResult Index()
        {
            return View();
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            return Json(employeeList);
        }

        [HttpGet]
        public IActionResult Search(string keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                return Json(employeeList);

            var lowered = keyword.Trim();
            var result = employeeList
                .Where(emp =>
                    (!string.IsNullOrEmpty(emp.Name) && emp.Name.IndexOf(lowered, System.StringComparison.OrdinalIgnoreCase) >= 0) ||
                    (!string.IsNullOrEmpty(emp.Department) && emp.Department.IndexOf(lowered, System.StringComparison.OrdinalIgnoreCase) >= 0))
                .ToList();

            return Json(result);
        }

        [HttpPost]
        public IActionResult Add([FromBody] Employee model)
        {
            if (model == null) return BadRequest("Invalid model");

            model.Id = nextEmployeeId++;
            employeeList.Add(model);
            return Json(model);
        }

        [HttpPost]
        public IActionResult Edit([FromBody] Employee model)
        {
            if (model == null) return BadRequest("Invalid model");

            var foundEmployee = employeeList.FirstOrDefault(emp => emp.Id == model.Id);
            if (foundEmployee == null) return NotFound();

            foundEmployee.Name = model.Name;
            foundEmployee.Department = model.Department;
            foundEmployee.Salary = model.Salary;

            return Json(foundEmployee);
        }

        [HttpPost]
        public IActionResult Delete(int id)
        {
            var foundEmployee = employeeList.FirstOrDefault(emp => emp.Id == id);
            if (foundEmployee == null) return NotFound();
            employeeList.Remove(foundEmployee);
            return Json(new { success = true });
        }
    }
}
