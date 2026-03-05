const fs = require('fs');
const https = require('https');

try {
    const envFile = fs.readFileSync('.env.local', 'utf-8');
    let keyMatch = envFile.match(/GEMINI_API_KEY=(.*)/);
    if (!keyMatch) {
        console.error("No key found");
        process.exit(1);
    }

    let key = keyMatch[1].trim();
    // Remove quotes if present
    if (key.startsWith('"') && key.endsWith('"')) {
        key = key.slice(1, -1);
    } else if (key.startsWith("'") && key.endsWith("'")) {
        key = key.slice(1, -1);
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

    https.get(url, (res) => {
        let rawData = '';
        res.on('data', (chunk) => { rawData += chunk; });
        res.on('end', () => {
            try {
                const parsedData = JSON.parse(rawData);
                if (parsedData.error) {
                    console.error("API Error: ", parsedData.error);
                    return;
                }

                const bidiModels = parsedData.models.filter(m =>
                    m.supportedGenerationMethods &&
                    m.supportedGenerationMethods.includes('bidiGenerateContent')
                );

                console.log("SUPPORTED BIDI MODELS:");
                bidiModels.forEach(m => console.log(`- ${m.name}`));

                console.log("\nALL MODELS:");
                parsedData.models.forEach(m => console.log(`- ${m.name}`));
            } catch (e) {
                console.error("Parse error:", e.message);
            }
        });
    }).on('error', (e) => {
        console.error("Request error: ", e.message);
    });

} catch (e) {
    console.error("File error:", e.message);
}
