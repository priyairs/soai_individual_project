
        // Allow Enter key to trigger translation
        document.getElementById('wordInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                translateWord();
            }
        });

        async function translateWord() {
            const word = document.getElementById("wordInput").value.trim();
            const direction = document.getElementById("direction").value;
            const resultDiv = document.getElementById("result");
            const translateBtn = document.getElementById("translateBtn");

            if (!word) {
                resultDiv.innerHTML = '<span class="error">Please enter some text to translate.</span>';
                return;
            }

            // Disable button and show loading
            translateBtn.disabled = true;
            translateBtn.textContent = 'Translating...';
            resultDiv.innerHTML = '<span class="loading">🔄 Translating your text...</span>';

            let sourceLang, targetLang;
            if (direction === "te-en") {
                sourceLang = "te";
                targetLang = "en";
            } else {
                sourceLang = "en";
                targetLang = "te";
            }

            try {
                let translation = await tryLibreTranslate(word, sourceLang, targetLang);
                
                if (!translation) {
                    translation = await tryMyMemory(word, sourceLang, targetLang);
                }
                
                if (!translation) {
                    throw new Error("All translation services are currently unavailable.");
                }

                resultDiv.innerHTML = `<span class="success"><strong>Translation:</strong><br>${translation}</span>`;
                
            } catch (err) {
                console.error('Translation error:', err);
                resultDiv.innerHTML = `<span class="error"><strong>Error:</strong> ${err.message}<br><br><em>Please try again or check your internet connection.</em></span>`;
            } finally {
                // Re-enable button
                translateBtn.disabled = false;
                translateBtn.textContent = 'Translate';
            }
        }

        async function tryLibreTranslate(text, source, target) {
            try {
                console.log('Trying LibreTranslate...');
                const response = await fetch("https://libretranslate.de/translate", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        q: text,
                        source: source,
                        target: target,
                        format: "text"
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const data = await response.json();
                const translated = data[0]?.[0]?.[0];
                if (translated) return translated.trim();

                
                if (data.translatedText && data.translatedText.trim()) {
                    console.log('LibreTranslate successful');
                    return data.translatedText.trim();
                }
                
                throw new Error('No translation returned from LibreTranslate');
                
            } catch (err) {
                console.error('LibreTranslate failed:', err);
                return null;
            }
        }

        async function tryMyMemory(text, source, target) {
            try {
                console.log('Trying MyMemory...');
                const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
                
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const data = await response.json();
                
                if (data.responseData && data.responseData.translatedText && 
                    data.responseData.translatedText.trim() && 
                    data.responseData.translatedText.toLowerCase() !== text.toLowerCase()) {
                    console.log('MyMemory successful');
                    return data.responseData.translatedText.trim();
                }
                
                throw new Error('No valid translation from MyMemory');
                
            } catch (err) {
                console.error('MyMemory failed:', err);
                return null;
            }
        }