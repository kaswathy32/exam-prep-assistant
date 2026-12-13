export function lockStudentId(call, currentUser) {
  if (!currentUser?.studentId) {
    throw new Error("This user has no student ID");
  }

  return {
    ...call,
    args: { ...call.args, studentId: currentUser.studentId },
  };
}