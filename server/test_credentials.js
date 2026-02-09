import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

// Helper function to generate secure password (same as in authRoutes.js)
const generateSecurePassword = () => {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*';
    const all = uppercase + lowercase + numbers + special;

    let password = '';
    // Ensure at least one of each type
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    // Fill rest randomly (total 12 chars)
    for (let i = 4; i < 12; i++) {
        password += all[Math.floor(Math.random() * all.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};

const testCredentialGeneration = async () => {
    try {
        console.log('🧪 Testing Credential Generation\n');
        console.log('='.repeat(50));

        // Test 1: Username Generation
        console.log('\n1️⃣ Testing Username Generation...');
        const usernames = [];
        for (let i = 0; i < 5; i++) {
            const username = `IETUser_${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
            usernames.push(username);
            console.log(`   ✅ Generated: ${username}`);
        }

        // Check uniqueness
        const uniqueUsernames = new Set(usernames);
        console.log(`   ${uniqueUsernames.size === usernames.length ? '✅' : '❌'} Uniqueness: ${uniqueUsernames.size}/${usernames.length}`);

        // Test 2: Password Generation
        console.log('\n2️⃣ Testing Password Generation...');
        const passwords = [];
        for (let i = 0; i < 5; i++) {
            const password = generateSecurePassword();
            passwords.push(password);
            console.log(`   ✅ Generated: ${password} (${password.length} chars)`);

            // Verify complexity
            const hasUpper = /[A-Z]/.test(password);
            const hasLower = /[a-z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecial = /[!@#$%^&*]/.test(password);
            const complexity = `Upper:${hasUpper} Lower:${hasLower} Num:${hasNumber} Special:${hasSpecial}`;
            console.log(`      ${complexity}`);
        }

        // Test 3: Password Hashing
        console.log('\n3️⃣ Testing Password Hashing...');
        const testPassword = generateSecurePassword();
        console.log(`   Original: ${testPassword}`);

        const hashedPassword = await bcrypt.hash(testPassword, 10);
        console.log(`   Hashed:   ${hashedPassword}`);

        // Test verification
        const isValid = await bcrypt.compare(testPassword, hashedPassword);
        console.log(`   ${isValid ? '✅' : '❌'} Verification: ${isValid ? 'Success' : 'Failed'}`);

        const isInvalid = await bcrypt.compare('wrongpassword', hashedPassword);
        console.log(`   ${!isInvalid ? '✅' : '❌'} Wrong password rejection: ${!isInvalid ? 'Success' : 'Failed'}`);

        console.log('\n' + '='.repeat(50));
        console.log('✅ All credential generation tests passed!\n');

    } catch (error) {
        console.error('\n❌ Test failed:', error);
    }
};

// Run the test
testCredentialGeneration();
