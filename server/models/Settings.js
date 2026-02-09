import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema({
    key: {
        type: String,
        unique: true,
        required: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Static method to get a setting
SettingsSchema.statics.getSetting = async function (key, defaultValue = null) {
    const setting = await this.findOne({ key });
    return setting ? setting.value : defaultValue;
};

// Static method to set a setting
SettingsSchema.statics.setSetting = async function (key, value) {
    return await this.findOneAndUpdate(
        { key },
        { key, value, updatedAt: new Date() },
        { upsert: true, new: true }
    );
};

const Settings = mongoose.model('Settings', SettingsSchema);

// Initialize default settings
export const initializeSettings = async () => {
    const defaults = [
        {
            key: 'displayCounter',
            value: { mode: 'actual', customValue: 3500, boost: 0 }
        },
        {
            key: 'revealDate',
            value: { date: '2026-02-12', time: '12:00' }
        },
        {
            key: 'registrationOpen',
            value: true
        },
        {
            key: 'chatEnabled',
            value: true
        },
        {
            key: 'maxRegistrations',
            value: 5000
        },
        {
            key: 'matchesGenerated',
            value: false
        }
    ];

    for (const setting of defaults) {
        const exists = await Settings.findOne({ key: setting.key });
        if (!exists) {
            await Settings.create(setting);
        }
    }
};

export default Settings;
