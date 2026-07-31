//promises practice

// Resolves successfully
const resolving_Promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("User data fetched successfully!");
  }, 1000);
});

resolving_Promise
  .then((result) => console.log("Resolved:", result))
  .catch((error) => console.log("This won't run:", error));

// Rejects / fails
const rejecting_Promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    reject("Failed to fetch user data — database connection lost.");
  }, 1000);
});

rejecting_Promise
  .then((result) => console.log("This won't run:", result))
  .catch((error) => console.log(" Rejected:", error));


  // Same two Promises as before, but consumed using async/await instead of .then()/.catch()

function resolvingPromise() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve("User data fetched successfully!");
    }, 1000);
  });
}

function rejectingPromise() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      reject("Failed to fetch user data — database connection lost.");
    }, 1000);
  });
}

// async function to consume the resolving Promise
async function testResolve() {
  try {
    const result = await resolvingPromise();
    console.log("Resolved:", result);
  } catch (error) {
    console.log("❌ This won't run:", error);
  }
}

// async function to consume the rejecting Promise
async function testReject() {
  try {
    const result = await rejectingPromise();
    console.log("This won't run:", result);
  } catch (error) {
    console.log(" Rejected:", error);
  }
}

testResolve();
testReject();