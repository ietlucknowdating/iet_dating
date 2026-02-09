import nodemailer from 'nodemailer';
import User from '../models/User.js';

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false // Helps avoid local certificate issues
    }
});

// Send OTP email for verification
export const sendOTPEmail = async (email, otp) => {
    try {
        const mailOptions = {
            from: `"IET Valentine 2025" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: '🔒 Your OTP Code - IET Valentine 2025',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="color: white; margin: 0;">💌 IET Valentine 2025</h1>
                    </div>
                    <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <h2 style="color: #333; margin-top: 0;">Verify Your Email</h2>
                        <p style="color: #666; font-size: 16px; line-height: 1.6;">
                            Your One-Time Password (OTP) for email verification is:
                        </p>
                        <div style="background: #f0f0f0; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                            <span style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px;">${otp}</span>
                        </div>
                        <p style="color: #666; font-size: 14px;">
                            This OTP will expire in 10 minutes. Do not share this code with anyone.
                        </p>
                        <p style="color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                            If you didn't request this, please ignore this email.
                        </p>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ OTP Email sent:', info.messageId);

        // Create or update shadow user with email log
        try {
            let user = await User.findOne({ emailVerifyId: email });
            if (!user) {
                user = await User.findOne({ email: email });
            }

            if (!user) {
                // Create shadow user
                user = new User({
                    emailVerifyId: email,
                    nickname: `Shadow_${Date.now()}`,
                    gender: 'other',
                    interestedIn: 'both',
                    bio: 'Shadow user placeholder',
                    isVerified: false
                });
            }

            if (!user.emailLogs) user.emailLogs = [];
            user.emailLogs.push({
                subject: 'OTP Verification',
                status: 'sent',
                timestamp: new Date(),
                metadata: { type: 'otp', messageId: info.messageId }
            });

            await user.save();
        } catch (userErr) {
            console.warn('⚠️ Failed to log email for shadow user:', userErr.message);
        }

        return true;
    } catch (error) {
        console.error('❌ Failed to send OTP email:', error);
        return false;
    }
};

// Send match notification email
export const sendMatchNotification = async (user, matchedUser) => {
    try {
        if (!user.email && !user.emailVerifyId) {
            console.log('⚠️ No email for user:', user.nickname);
            return false;
        }

        const recipientEmail = user.email || user.emailVerifyId;

        const mailOptions = {
            from: `"IET Valentine 2025" <${process.env.EMAIL_USER}>`,
            to: recipientEmail,
            subject: '💖 You Have a Match! - IET Valentine 2025',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fff0f5;">
                    <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 40px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">💘 You Have a Match!</h1>
                    </div>
                    <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <h2 style="color: #f5576c; margin-top: 0;">Hello ${user.nickname}! 💖</h2>
                        <p style="color: #666; font-size: 16px; line-height: 1.8;">
                            Great news! Our matching algorithm has found someone special for you.
                        </p>
                        <div style="background: linear-gradient(135deg, #ffeef8 0%, #ffe8f0 100%); padding: 25px; border-radius: 12px; margin: 25px 0; border-left: 4px solid #f5576c;">
                            <p style="color: #333; font-size: 18px; margin: 0; font-weight: 600;">
                                Your Match: <span style="color: #f5576c;">${matchedUser.nickname}</span>
                            </p>
                            <p style="color: #666; font-size: 14px; margin: 10px 0 0 0;">
                                ${matchedUser.bio}
                            </p>
                        </div>
                        <p style="color: #666; font-size: 16px; line-height: 1.8;">
                            Log in to your account to see more details and start chatting with your match!
                        </p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${process.env.FRONTEND_URL}" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 15px 40px; text-decoration: none; border-radius: 25px; font-weight: bold; font-size: 16px; display: inline-block;">
                                View Your Match
                            </a>
                        </div>
                        <p style="color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                            Happy Valentine's Day! ❤️<br>
                            IET Valentine 2025 Team
                        </p>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Match notification sent to:', recipientEmail);

        // Log email
        if (!user.emailLogs) user.emailLogs = [];
        user.emailLogs.push({
            subject: 'Match Notification',
            status: 'sent',
            timestamp: new Date(),
            metadata: { type: 'match_notification', matchedWith: matchedUser.nickname, messageId: info.messageId }
        });
        await user.save();

        return true;
    } catch (error) {
        console.error('❌ Failed to send match notification:', error);

        // Log failure
        if (!user.emailLogs) user.emailLogs = [];
        user.emailLogs.push({
            subject: 'Match Notification',
            status: 'failed',
            error: error.message,
            timestamp: new Date(),
            metadata: { type: 'match_notification' }
        });
        await user.save();

        return false;
    }
};

// Send login credentials email
export const sendCredentialsEmail = async (email, username, password) => {
    try {
        const mailOptions = {
            from: `"IET Valentine 2025" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: '🔑 Your Login Credentials - IET Valentine 2025',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f0f8ff;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="color: white; margin: 0;">🔐 Your Login Credentials</h1>
                    </div>
                    <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <h2 style="color: #333; margin-top: 0;">Registration Successful! 🎉</h2>
                        <p style="color: #666; font-size: 16px; line-height: 1.8;">
                            Thank you for registering with IET Valentine 2025! Your account has been created successfully.
                        </p>
                        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 20px; margin: 25px 0; border-radius: 8px;">
                            <p style="color: #856404; font-weight: bold; margin: 0 0 10px 0; font-size: 16px;">
                                ⚠️ IMPORTANT - Save These Credentials!
                            </p>
                            <p style="color: #856404; margin: 0; font-size: 14px;">
                                You will need these to log in on reveal day. Please save them securely.
                            </p>
                        </div>
                        <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; margin: 25px 0;">
                            <div style="margin-bottom: 20px;">
                                <p style="color: #666; font-size: 14px; margin: 0 0 8px 0;">Username:</p>
                                <p style="color: #333; font-size: 20px; font-weight: bold; margin: 0; font-family: 'Courier New', monospace; background: white; padding: 12px; border-radius: 6px; border: 2px solid #667eea;">
                                    ${username}
                                </p>
                            </div>
                            <div>
                                <p style="color: #666; font-size: 14px; margin: 0 0 8px 0;">Password:</p>
                                <p style="color: #333; font-size: 20px; font-weight: bold; margin: 0; font-family: 'Courier New', monospace; background: white; padding: 12px; border-radius: 6px; border: 2px solid #667eea;">
                                    ${password}
                                </p>
                            </div>
                        </div>
                        <div style="background: #d1ecf1; border-left: 4px solid #0c5460; padding: 20px; margin: 25px 0; border-radius: 8px;">
                            <p style="color: #0c5460; margin: 0; font-size: 14px; line-height: 1.6;">
                                <strong>📅 When to Login:</strong><br>
                                You can use these credentials to login on <strong>reveal day</strong> when your match is announced. 
                                We'll notify you via email when it's time!
                            </p>
                        </div>
                        <div style="background: #f8d7da; border-left: 4px solid #dc3545; padding: 20px; margin: 25px 0; border-radius: 8px;">
                            <p style="color: #721c24; margin: 0; font-size: 14px; line-height: 1.6;">
                                <strong>🔒 Security Tips:</strong><br>
                                • Keep these credentials confidential<br>
                                • Don't share them with anyone<br>
                                • Save this email or write them down securely
                            </p>
                        </div>
                        <p style="color: #999; font-size: 12px; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                            If you didn't register for this, please contact us immediately.<br>
                            IET Valentine 2025 Team ❤️
                        </p>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Credentials email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Failed to send credentials email:', error);
        return { success: false, error: error.message };
    }
};

export default { sendOTPEmail, sendMatchNotification, sendCredentialsEmail };
