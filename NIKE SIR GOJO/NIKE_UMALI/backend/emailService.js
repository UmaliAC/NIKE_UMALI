
const sendVerificationEmail = async (name, email, code) => {
    console.log("\n=================================");
    console.log("NIKE EMAIL VERIFICATION");
    console.log("=================================");
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Verification Code:", code);
    console.log("=================================\n");

    return true;
};

module.exports = sendVerificationEmail;
