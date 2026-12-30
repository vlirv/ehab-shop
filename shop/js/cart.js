// MODULE S3 · Owner: Wael
// Send signed-out shoppers to login before showing their cart.
// Run the following action only when this condition is true.
if (!auth.token()) signIn();
