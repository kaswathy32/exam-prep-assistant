import { lockStudentId } from "./lockStudent.js";
import { getStudentProgress } from "./studentTools.js";

const ravi = { studentId: "S102", role: "student" };
const teacher = { studentId: null, role: "teacher" };

// Pretend the AI was tricked into asking for Anu's marks.
const trickedCall = {
  name: "getStudentProgress",
  args: { studentId: "S101" },
  id: "test-1",
  type: "tool_call",
};

console.log("1) Ravi is logged in, but the AI asked for:", trickedCall.args.studentId);

const safeCall = lockStudentId(trickedCall, ravi);
console.log("   The code changed it to:", safeCall.args.studentId);

const result = await getStudentProgress.invoke(safeCall);
console.log("   Tool result:", result.content ?? result);

console.log("\n2) A teacher tries to use the student tool:");
try {
  lockStudentId(trickedCall, teacher);
  console.log("   PROBLEM: the lock did not stop the teacher");
} catch (error) {
  console.log("   Blocked:", error.message);
}