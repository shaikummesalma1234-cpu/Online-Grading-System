
let assignments = [];
let listeners = [];

export const getAssignments = () => assignments;

export const addAssignment = (assignment) => {
  assignments = [...assignments, assignment];
  listeners.forEach((fn) => fn(assignments));
};

export const subscribeAssignments = (callback) => {
  listeners.push(callback);
  callback(assignments); 
  return () => {
    listeners = listeners.filter((fn) => fn !== callback);
  };
};

