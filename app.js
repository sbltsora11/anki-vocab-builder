// ===== Anki Vocab Builder - Main App Logic =====

(function () {
    'use strict';

    // ===== Config & State =====
    const DEFAULT_ANKI_URL = 'http://127.0.0.1:8765';
    const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
    const FREEMODEL_API_URL = 'https://cc.freemodel.dev/v1/messages';
    const GOOGLE_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
    const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
    const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
    const NINE_ROUTER_BASE_URL = 'http://localhost:20128/v1';
    const HISTORY_KEY = 'anki-vocab-history';
    const SETTINGS_KEY = 'anki-vocab-settings';
    const MAX_HISTORY = 50;

    let settings = {
        aiProvider: 'groq',
        groqApiKey: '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',
        groqModel: 'llama-3.3-70b-versatile',
        freemodelApiKey: '',
        freemodelModel: 'claude-t0',
        googleApiKey: '',
        googleModel: 'gemini-2.5-flash',
        nineRouterApiUrl: NINE_ROUTER_BASE_URL,
        nineRouterApiKey: '',
        nineRouterModel: 'code',
        openrouterApiKey: '',
        openrouterModel: 'meta-llama/llama-3.3-70b-instruct:free',
        deepseekApiKey: '',
        deepseekModel: 'deepseek-chat',
        customApiUrl: '',
        customApiKey: '',
        customModel: '',
        ankiUrl: DEFAULT_ANKI_URL,
        ankiDeck: '',
        ankiNoteType: '',
        theme: 'dark',
    };

    // ===== DOM Elements =====
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const els = {
        // Settings
        settingsPanel: $('#settings-panel'),
        btnSettings: $('#btn-settings'),
        btnTheme: $('#btn-theme'),
        btnCloseSettings: $('#btn-close-settings'),
        btnSaveSettings: $('#btn-save-settings'),
        aiProvider: $('#ai-provider'),
        groqFields: $('#groq-fields'),
        freemodelFields: $('#freemodel-fields'),
        googleFields: $('#google-fields'),
        nineRouterFields: $('#nine-router-fields'),
        customFields: $('#custom-fields'),
        openrouterFields: $('#openrouter-fields'),
        deepseekFields: $('#deepseek-fields'),
        groqApiKey: $('#groq-api-key'),
        groqModel: $('#groq-model'),
        freemodelApiKey: $('#freemodel-api-key'),
        freemodelModel: $('#freemodel-model'),
        googleApiKey: $('#google-api-key'),
        googleModel: $('#google-model'),
        googleModelPreset: $('#google-model-preset'),
        nineRouterApiUrl: $('#nine-router-api-url'),
        nineRouterApiKey: $('#nine-router-api-key'),
        nineRouterModel: $('#nine-router-model'),
        openrouterApiKey: $('#openrouter-api-key'),
        openrouterModelPreset: $('#openrouter-model-preset'),
        openrouterModel: $('#openrouter-model'),
        deepseekApiKey: $('#deepseek-api-key'),
        deepseekModel: $('#deepseek-model'),
        customApiUrl: $('#custom-api-url'),
        customApiKey: $('#custom-api-key'),
        customModel: $('#custom-model'),
        ankiUrl: $('#anki-url'),
        ankiDeck: $('#anki-deck'),
        ankiNoteType: $('#anki-notetype'),
        btnToggleKey: $('#btn-toggle-key'),
        btnToggleFreemodelKey: $('#btn-toggle-freemodel-key'),
        btnToggleGoogleKey: $('#btn-toggle-google-key'),
        btnToggleNineRouterKey: $('#btn-toggle-nine-router-key'),
        btnToggleOpenrouterKey: $('#btn-toggle-openrouter-key'),
        btnToggleDeepseekKey: $('#btn-toggle-deepseek-key'),
        btnToggleCustomKey: $('#btn-toggle-custom-key'),
        btnTestAnki: $('#btn-test-anki'),
        btnRefreshDecks: $('#btn-refresh-decks'),
        btnRefreshNotetypes: $('#btn-refresh-notetypes'),
        ankiStatus: $('#anki-status'),

        // Word Input
        wordInput: $('#word-input'),
        btnGenerate: $('#btn-generate'),

        // Fields
        fieldsSection: $('#fields-section'),
        wordBadge: $('#word-badge'),
        fieldWord: $('#field-word'),
        fieldIpa: $('#field-ipa'),
        fieldPartOfSpeech: $('#field-partofspeech'),
        fieldMeaning: $('#field-meaning'),
        fieldExplanation: $('#field-explanation'),
        fieldExample: $('#field-example'),
        fieldSentenceEn: $('#field-sentence-en'),
        fieldSentenceVi: $('#field-sentence-vi'),
        btnClearFields: $('#btn-clear-fields'),
        btnAddAnki: $('#btn-add-anki'),

        // History
        historyList: $('#history-list'),
        btnClearHistory: $('#btn-clear-history'),
    };

    // ===== Toast System =====
    function showToast(message, type = 'info', duration = 3500) {
        const container = $('#toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️',
        };

        toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
        container.appendChild(toast);

        toast.addEventListener('click', () => removeToast(toast));

        setTimeout(() => removeToast(toast), duration);
    }

    function removeToast(toast) {
        if (toast.classList.contains('toast-exit')) return;
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 300);
    }

    // ===== Settings Management =====
    function loadSettings() {
        try {
            const saved = localStorage.getItem(SETTINGS_KEY);
            if (saved) {
                settings = { ...settings, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.warn('Failed to load settings:', e);
        }

        applyTheme(settings.theme);
        els.aiProvider.value = settings.aiProvider || 'groq';
        els.groqApiKey.value = settings.groqApiKey;
        els.groqModel.value = settings.groqModel;
        els.freemodelApiKey.value = settings.freemodelApiKey || '';
        els.freemodelModel.value = settings.freemodelModel || 'claude-t0';
        els.googleApiKey.value = settings.googleApiKey || '';
        const gModel = settings.googleModel || 'gemini-2.5-flash';
        els.googleModel.value = gModel;
        const gPresetOpts = Array.from(els.googleModelPreset.options).map(o => o.value);
        els.googleModelPreset.value = gPresetOpts.includes(gModel) ? gModel : '__custom__';
        els.nineRouterApiUrl.value = settings.nineRouterApiUrl || NINE_ROUTER_BASE_URL;
        els.nineRouterApiKey.value = settings.nineRouterApiKey || '';
        els.nineRouterModel.value = settings.nineRouterModel || 'code';
        els.openrouterApiKey.value = settings.openrouterApiKey || '';
        const orModel = settings.openrouterModel || 'meta-llama/llama-3.3-70b-instruct:free';
        els.openrouterModel.value = orModel;
        // Sync preset dropdown
        const orPresetOpts = Array.from(els.openrouterModelPreset.options).map(o => o.value);
        els.openrouterModelPreset.value = orPresetOpts.includes(orModel) ? orModel : '__custom__';
        els.deepseekApiKey.value = settings.deepseekApiKey || '';
        els.deepseekModel.value = settings.deepseekModel || 'deepseek-chat';
        els.customApiUrl.value = settings.customApiUrl || '';
        els.customApiKey.value = settings.customApiKey || '';
        els.customModel.value = settings.customModel || '';
        els.ankiUrl.value = settings.ankiUrl || DEFAULT_ANKI_URL;
        updateProviderFields();
    }

    function applyTheme(theme) {
        settings.theme = theme === 'light' ? 'light' : 'dark';
        document.documentElement.dataset.theme = settings.theme;
        const nextTheme = settings.theme === 'dark' ? 'sáng' : 'tối';
        els.btnTheme.title = `Chuyển sang giao diện ${nextTheme}`;
        els.btnTheme.setAttribute('aria-label', `Chuyển sang giao diện ${nextTheme}`);
    }

    function toggleTheme() {
        applyTheme(settings.theme === 'dark' ? 'light' : 'dark');
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) {
            console.warn('Failed to save theme:', e);
        }
    }

    function updateProviderFields() {
        const provider = els.aiProvider.value;
        els.groqFields.style.display = provider === 'groq' ? '' : 'none';
        els.freemodelFields.style.display = provider === 'freemodel' ? '' : 'none';
        els.googleFields.style.display = provider === 'google' ? '' : 'none';
        els.nineRouterFields.style.display = provider === '9router' ? '' : 'none';
        els.openrouterFields.style.display = provider === 'openrouter' ? '' : 'none';
        els.deepseekFields.style.display = provider === 'deepseek' ? '' : 'none';
        els.customFields.style.display = provider === 'custom' ? '' : 'none';
    }

    function saveSettings() {
        settings.aiProvider = els.aiProvider.value;
        settings.groqApiKey = els.groqApiKey.value.trim();
        settings.groqModel = els.groqModel.value;
        settings.freemodelApiKey = els.freemodelApiKey.value.trim();
        settings.freemodelModel = els.freemodelModel.value;
        settings.googleApiKey = els.googleApiKey.value.trim();
        settings.googleModel = els.googleModel.value.trim() || 'gemini-2.5-flash';
        settings.nineRouterApiUrl = els.nineRouterApiUrl.value.trim();
        settings.nineRouterApiKey = els.nineRouterApiKey.value.trim();
        settings.nineRouterModel = els.nineRouterModel.value.trim();
        settings.openrouterApiKey = els.openrouterApiKey.value.trim();
        settings.openrouterModel = els.openrouterModel.value.trim();
        settings.deepseekApiKey = els.deepseekApiKey.value.trim();
        settings.deepseekModel = els.deepseekModel.value.trim() || 'deepseek-chat';
        settings.customApiUrl = els.customApiUrl.value.trim();
        settings.customApiKey = els.customApiKey.value.trim();
        settings.customModel = els.customModel.value.trim();
        settings.ankiUrl = els.ankiUrl.value.trim() || DEFAULT_ANKI_URL;
        settings.ankiDeck = els.ankiDeck.value;
        settings.ankiNoteType = els.ankiNoteType.value;

        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) {
            console.warn('Failed to save settings:', e);
        }

        showToast('Đã lưu cài đặt!', 'success');
        closeSettings();
    }

    function openSettings() {
        els.settingsPanel.classList.add('open');
    }

    function closeSettings() {
        els.settingsPanel.classList.remove('open');
    }

    // ===== AnkiConnect API =====
    async function ankiRequest(action, params = {}) {
        const url = settings.ankiUrl || DEFAULT_ANKI_URL;
        const body = JSON.stringify({ action, version: 6, params });

        let response;
        try {
            response = await fetch(url, {
                method: 'POST',
                body,
            });
        } catch (networkError) {
            // Provide clear diagnostics for the most common failure modes
            const isFileProtocol = window.location.protocol === 'file:';
            let helpMsg = 'Không thể kết nối tới AnkiConnect.\n\n';
            helpMsg += '1. Đảm bảo Anki đang mở.\n';
            helpMsg += '2. Đảm bảo add-on AnkiConnect (code: 2055492159) đã được cài.\n';
            helpMsg += '3. Vào Anki → Tools → Add-ons → AnkiConnect → Config, đặt:\n';
            helpMsg += `   "webCorsOriginList": ["*"]\n`;
            if (isFileProtocol) {
                helpMsg += '4. Bạn đang mở file trực tiếp (file://). Hãy dùng Live Server hoặc http-server để serve trang web.\n';
            }
            helpMsg += '4. Khởi động lại Anki sau khi thay đổi config.';
            throw new Error(helpMsg);
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        return data.result;
    }

    async function testAnkiConnection() {
        try {
            const version = await ankiRequest('version');
            updateAnkiStatus(true, `AnkiConnect v${version}`);
            showToast(`Kết nối thành công! AnkiConnect v${version}`, 'success');
            return true;
        } catch (e) {
            updateAnkiStatus(false);
            console.error('AnkiConnect error:', e.message);
            showToast('Không thể kết nối AnkiConnect. Xem console (F12) để biết chi tiết.', 'error', 6000);
            return false;
        }
    }

    function updateAnkiStatus(connected, text) {
        const dot = els.ankiStatus.querySelector('.status-dot');
        dot.className = `status-dot ${connected ? 'connected' : 'disconnected'}`;
        els.ankiStatus.childNodes[els.ankiStatus.childNodes.length - 1].textContent =
            connected ? ` ${text || 'Đã kết nối'}` : ' Chưa kết nối AnkiConnect';
    }

    async function loadDecks() {
        try {
            const decks = await ankiRequest('deckNames');
            els.ankiDeck.innerHTML = '<option value="">-- Chọn deck --</option>';
            decks.forEach((deck) => {
                const opt = document.createElement('option');
                opt.value = deck;
                opt.textContent = deck;
                if (deck === settings.ankiDeck) opt.selected = true;
                els.ankiDeck.appendChild(opt);
            });
            updateAnkiStatus(true, 'Đã kết nối');
        } catch (e) {
            showToast('Không thể tải danh sách deck', 'error');
            updateAnkiStatus(false);
        }
    }

    async function loadNoteTypes() {
        try {
            const models = await ankiRequest('modelNames');
            els.ankiNoteType.innerHTML = '<option value="">-- Chọn note type --</option>';
            models.forEach((model) => {
                const opt = document.createElement('option');
                opt.value = model;
                opt.textContent = model;
                if (model === settings.ankiNoteType) opt.selected = true;
                els.ankiNoteType.appendChild(opt);
            });
        } catch (e) {
            showToast('Không thể tải danh sách note type', 'error');
        }
    }

    // ===== AI API =====
    function getApiConfig() {
        if (settings.aiProvider === 'freemodel') {
            return {
                url: FREEMODEL_API_URL,
                apiKey: settings.freemodelApiKey,
                model: settings.freemodelModel,
                providerName: 'FreeModel',
                format: 'anthropic',
            };
        }
        if (settings.aiProvider === 'google') {
            return {
                url: `${GOOGLE_API_BASE_URL}/models/${settings.googleModel}:generateContent`,
                apiKey: settings.googleApiKey,
                model: settings.googleModel,
                providerName: 'Google AI',
                format: 'google',
            };
        }
        if (settings.aiProvider === '9router') {
            let url = settings.nineRouterApiUrl || NINE_ROUTER_BASE_URL;
            if (url && !url.endsWith('/chat/completions') && !url.endsWith('/chat/completions/')) {
                url = url.replace(/\/$/, '') + '/chat/completions';
            }
            return {
                url: url,
                apiKey: settings.nineRouterApiKey,
                model: settings.nineRouterModel,
                providerName: '9Router',
                format: 'openai',
            };
        }
        if (settings.aiProvider === 'openrouter') {
            return {
                url: OPENROUTER_API_URL,
                apiKey: settings.openrouterApiKey,
                model: settings.openrouterModel,
                providerName: 'OpenRouter',
                format: 'openrouter',
            };
        }
        if (settings.aiProvider === 'deepseek') {
            return {
                url: DEEPSEEK_API_URL,
                apiKey: settings.deepseekApiKey,
                model: settings.deepseekModel || 'deepseek-chat',
                providerName: 'DeepSeek',
                format: 'openai',
            };
        }
        if (settings.aiProvider === 'custom') {
            let url = settings.customApiUrl;
            if (url && !url.endsWith('/chat/completions') && !url.endsWith('/chat/completions/')) {
                url = url.replace(/\/$/, '') + '/chat/completions';
            }
            return {
                url: url,
                apiKey: settings.customApiKey,
                model: settings.customModel,
                providerName: 'Custom API',
                format: 'openai',
            };
        }
        // Default: Groq
        return {
            url: GROQ_API_URL,
            apiKey: settings.groqApiKey,
            model: settings.groqModel,
            providerName: 'Groq',
            format: 'openai',
        };
    }

    async function generateVocabData(word) {
        const config = getApiConfig();

        if (settings.aiProvider !== 'custom' && !config.apiKey) {
            showToast(`Vui lòng nhập API Key cho ${config.providerName} trong Cài đặt`, 'warning');
            openSettings();
            return null;
        }

        if (!config.url) {
            showToast('Vui lòng nhập API URL trong Cài đặt', 'warning');
            openSettings();
            return null;
        }

        if (!config.model) {
            showToast('Vui lòng chọn/nhập Model trong Cài đặt', 'warning');
            openSettings();
            return null;
        }

        const systemPrompt = `Bạn là một trợ lý dạy từ vựng tiếng Anh cho người Việt Nam. Khi được cho một từ tiếng Anh, bạn hãy trả về dữ liệu JSON với các trường sau:

{
  "word": "từ gốc",
  "ipa": "phiên âm IPA (ví dụ: /wɜːrd/)",
  "part_of_speech": "loại từ (noun, verb, adjective, adverb, etc.)",
  "meaning_vi": "nghĩa tiếng Việt ngắn gọn",
  "explanation_vi": "giải thích chi tiết bằng tiếng Việt, bao gồm các sắc thái nghĩa",
  "examples": "2-3 câu ví dụ tiếng Anh (mỗi câu một dòng)",
  "sentence_en": "một câu hoàn chỉnh sử dụng từ này trong ngữ cảnh thực tế",
  "sentence_vi": "dịch câu trên sang tiếng Việt tự nhiên"
}

Chỉ trả về JSON, không thêm bất kỳ text nào khác. Đảm bảo JSON hợp lệ.`;

        let response;

        if (config.format === 'google') {
            const requestBody = {
                systemInstruction: {
                    parts: [{ text: systemPrompt }],
                },
                contents: [
                    { role: 'user', parts: [{ text: `Từ: "${word}"` }] },
                ],
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 1024,
                    responseMimeType: 'application/json',
                },
            };

            response = await fetch(`${config.url}?key=${config.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
            });
        } else if (config.format === 'anthropic') {
            // Anthropic Messages API format (used by FreeModel)
            const requestBody = {
                model: config.model,
                system: systemPrompt,
                messages: [
                    { role: 'user', content: `Từ: "${word}"` },
                ],
                temperature: 0.3,
                max_tokens: 1024,
            };

            response = await fetch(config.url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': config.apiKey,
                    'anthropic-version': '2023-06-01',
                },
                body: JSON.stringify(requestBody),
            });
        } else {
            // OpenAI-compatible format (Groq, 9Router, OpenRouter, Custom)
            let messages;
            if (config.format === 'openrouter') {
                // Some OpenRouter free models don't support system role,
                // so merge system prompt into the user message
                messages = [
                    { role: 'user', content: `${systemPrompt}\n\nTừ: "${word}"` },
                ];
            } else {
                messages = [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: `Từ: "${word}"` },
                ];
            }

            const requestBody = {
                model: config.model,
                messages,
                temperature: 0.3,
                max_tokens: 1024,
            };

            if (settings.aiProvider === 'groq') {
                requestBody.response_format = { type: 'json_object' };
            }

            const headers = {
                'Content-Type': 'application/json',
            };
            if (config.apiKey) {
                headers['Authorization'] = `Bearer ${config.apiKey}`;
            }
            if (config.format === 'openrouter') {
                headers['HTTP-Referer'] = window.location.href;
                headers['X-Title'] = 'Anki Vocab Builder';
            }

            response = await fetch(config.url, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(requestBody),
            });
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error(`${config.providerName} error response:`, JSON.stringify(errorData, null, 2));
            const errorMsg = errorData?.error?.metadata?.raw
                || errorData?.error?.message
                || `HTTP ${response.status}`;
            throw new Error(`${config.providerName} error: ${errorMsg}`);
        }

        const data = await response.json();

        // OpenRouter: check for error in 200 response body
        if (data.error) {
            console.error(`${config.providerName} body error:`, JSON.stringify(data.error, null, 2));
            const errorMsg = data.error?.metadata?.raw
                || data.error?.message
                || 'Unknown error';
            throw new Error(`${config.providerName} error: ${errorMsg}`);
        }

        // Extract content based on API format
        let content;
        if (config.format === 'google') {
            content = data.candidates?.[0]?.content?.parts?.[0]?.text;
        } else if (config.format === 'anthropic') {
            // Anthropic response: { content: [{ type: 'text', text: '...' }] }
            content = data.content?.[0]?.text;
        } else {
            // OpenAI response: { choices: [{ message: { content: '...' } }] }
            content = data.choices?.[0]?.message?.content;
        }

        if (!content) {
            throw new Error(`Không nhận được response từ ${config.providerName}`);
        }

        let jsonStr = content.trim();
        const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            jsonStr = jsonMatch[1].trim();
        }

        const firstBrace = jsonStr.indexOf('{');
        const lastBrace = jsonStr.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            jsonStr = jsonStr.slice(firstBrace, lastBrace + 1);
        }

        try {
            return JSON.parse(jsonStr);
        } catch (e) {
            console.error('Raw AI response:', content);
            throw new Error(`${config.providerName} trả về JSON không hợp lệ`);
        }
    }

    // ===== UI Logic =====
    function setLoading(button, loading) {
        const textEl = button.querySelector('.btn-text');
        const loadingEl = button.querySelector('.btn-loading');
        if (textEl) textEl.style.display = loading ? 'none' : '';
        if (loadingEl) loadingEl.style.display = loading ? 'inline-flex' : 'none';
        button.disabled = loading;
    }

    function showSkeletonFields() {
        els.fieldsSection.style.display = '';
        const inputs = els.fieldsSection.querySelectorAll('.input');
        inputs.forEach((input) => {
            input.classList.add('skeleton');
            if (input.tagName === 'INPUT') input.value = '██████████';
            else input.value = '████████████████████\n██████████████';
        });
    }

    function removeSkeletonFields() {
        const inputs = els.fieldsSection.querySelectorAll('.input');
        inputs.forEach((input) => input.classList.remove('skeleton'));
    }

    function fillFields(data) {
        removeSkeletonFields();
        els.fieldWord.value = data.word || '';
        els.fieldIpa.value = data.ipa || '';
        els.fieldPartOfSpeech.value = data.part_of_speech || '';
        els.fieldMeaning.value = data.meaning_vi || '';
        els.fieldExplanation.value = data.explanation_vi || '';
        els.fieldExample.value = data.examples || '';
        els.fieldSentenceEn.value = data.sentence_en || '';
        els.fieldSentenceVi.value = data.sentence_vi || '';
        els.wordBadge.textContent = data.word || '';
    }

    function clearFields() {
        els.fieldsSection.style.display = 'none';
        els.fieldWord.value = '';
        els.fieldIpa.value = '';
        els.fieldPartOfSpeech.value = '';
        els.fieldMeaning.value = '';
        els.fieldExplanation.value = '';
        els.fieldExample.value = '';
        els.fieldSentenceEn.value = '';
        els.fieldSentenceVi.value = '';
        els.wordBadge.textContent = '';
        els.wordInput.value = '';
        els.wordInput.focus();
    }

    function getFieldValues() {
        return {
            Word: els.fieldWord.value,
            IPA: els.fieldIpa.value,
            'Loại từ': els.fieldPartOfSpeech.value,
            'Nghĩa (VI)': els.fieldMeaning.value,
            'Giải thích (VI)': els.fieldExplanation.value,
            'Ví dụ (gộp)': els.fieldExample.value,
            'Câu gốc tiếng Anh': els.fieldSentenceEn.value,
            'Dịch nghĩa cả câu (VI)': els.fieldSentenceVi.value,
        };
    }

    // ===== Generate Handler =====
    async function handleGenerate() {
        const word = els.wordInput.value.trim();
        if (!word) {
            showToast('Vui lòng nhập từ tiếng Anh', 'warning');
            els.wordInput.focus();
            return;
        }

        setLoading(els.btnGenerate, true);
        showSkeletonFields();

        try {
            const data = await generateVocabData(word);
            if (data) {
                fillFields(data);
                showToast(`Đã tạo dữ liệu cho "${word}" 🎉`, 'success');
            } else {
                els.fieldsSection.style.display = 'none';
            }
        } catch (e) {
            console.error('Generate error:', e);
            els.fieldsSection.style.display = 'none';
            showToast(`Lỗi: ${e.message}`, 'error', 5000);
        } finally {
            setLoading(els.btnGenerate, false);
        }
    }

    // ===== Add to Anki Handler =====
    async function handleAddToAnki() {
        if (!settings.ankiDeck) {
            showToast('Vui lòng chọn Deck trong Cài đặt', 'warning');
            openSettings();
            return;
        }
        if (!settings.ankiNoteType) {
            showToast('Vui lòng chọn Note Type trong Cài đặt', 'warning');
            openSettings();
            return;
        }

        const fields = getFieldValues();
        if (!fields.Word) {
            showToast('Chưa có từ nào để thêm', 'warning');
            return;
        }

        setLoading(els.btnAddAnki, true);

        try {
            // Get the actual field names of the note type
            const modelFields = await ankiRequest('modelFieldNames', {
                modelName: settings.ankiNoteType,
            });

            // Build field mapping based on available fields
            const noteFields = {};
            modelFields.forEach((fieldName) => {
                if (fields[fieldName] !== undefined) {
                    noteFields[fieldName] = fields[fieldName];
                }
            });

            // Ensure at least the Word field is mapped
            if (Object.keys(noteFields).length === 0) {
                // Try to map the first field to Word
                if (modelFields.length > 0) {
                    noteFields[modelFields[0]] = fields.Word;
                }
            }

            await ankiRequest('addNote', {
                note: {
                    deckName: settings.ankiDeck,
                    modelName: settings.ankiNoteType,
                    fields: noteFields,
                    options: {
                        allowDuplicate: false,
                        duplicateScope: 'deck',
                    },
                },
            });

            showToast(`Đã thêm "${fields.Word}" vào Anki! 🎊`, 'success');
            addToHistory(fields);
            clearFields();
        } catch (e) {
            console.error('Add to Anki error:', e);
            showToast(`Lỗi: ${e.message}`, 'error', 5000);
        } finally {
            setLoading(els.btnAddAnki, false);
        }
    }

    // ===== History =====
    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
        } catch {
            return [];
        }
    }

    function addToHistory(fields) {
        const history = getHistory();
        history.unshift({
            word: fields.Word,
            ipa: fields.IPA,
            meaning: fields['Nghĩa (VI)'],
            time: new Date().toISOString(),
        });

        // Keep only last MAX_HISTORY
        if (history.length > MAX_HISTORY) {
            history.length = MAX_HISTORY;
        }

        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        const history = getHistory();

        if (history.length === 0) {
            els.historyList.innerHTML = '<p class="history-empty">Chưa có từ nào được thêm</p>';
            return;
        }

        els.historyList.innerHTML = history
            .map((item) => {
                const time = formatTime(item.time);
                return `
                <div class="history-item">
                    <div class="history-item-left">
                        <span class="history-word">${escapeHtml(item.word)}</span>
                        <span class="history-ipa">${escapeHtml(item.ipa || '')}</span>
                        <span class="history-meaning">${escapeHtml(item.meaning || '')}</span>
                    </div>
                    <span class="history-time">${time}</span>
                </div>
            `;
            })
            .join('');
    }

    function clearHistory() {
        localStorage.removeItem(HISTORY_KEY);
        renderHistory();
        showToast('Đã xóa lịch sử', 'info');
    }

    function formatTime(isoString) {
        try {
            const date = new Date(isoString);
            const now = new Date();
            const diff = now - date;

            if (diff < 60000) return 'Vừa xong';
            if (diff < 3600000) return `${Math.floor(diff / 60000)} phút trước`;
            if (diff < 86400000) return `${Math.floor(diff / 3600000)} giờ trước`;
            if (diff < 604800000) return `${Math.floor(diff / 86400000)} ngày trước`;

            return date.toLocaleDateString('vi-VN');
        } catch {
            return '';
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ===== Event Listeners =====
    function bindEvents() {
        // Settings
        els.btnSettings.addEventListener('click', openSettings);
        els.btnTheme.addEventListener('click', toggleTheme);
        els.btnCloseSettings.addEventListener('click', closeSettings);
        els.btnSaveSettings.addEventListener('click', saveSettings);

        els.settingsPanel.addEventListener('click', (e) => {
            if (e.target === els.settingsPanel) closeSettings();
        });

        // Toggle API key visibility
        els.btnToggleKey.addEventListener('click', () => {
            const input = els.groqApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        els.btnToggleFreemodelKey.addEventListener('click', () => {
            const input = els.freemodelApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        els.btnToggleGoogleKey.addEventListener('click', () => {
            const input = els.googleApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        els.btnToggleNineRouterKey.addEventListener('click', () => {
            const input = els.nineRouterApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        els.btnToggleOpenrouterKey.addEventListener('click', () => {
            const input = els.openrouterApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        els.btnToggleDeepseekKey.addEventListener('click', () => {
            const input = els.deepseekApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        // Sync Google model preset <-> text input
        els.googleModelPreset.addEventListener('change', () => {
            const val = els.googleModelPreset.value;
            if (val !== '__custom__') {
                els.googleModel.value = val;
            } else {
                els.googleModel.value = '';
                els.googleModel.focus();
            }
        });

        els.googleModel.addEventListener('input', () => {
            const val = els.googleModel.value.trim();
            const presetOpts = Array.from(els.googleModelPreset.options).map(o => o.value);
            els.googleModelPreset.value = presetOpts.includes(val) ? val : '__custom__';
        });

        // Sync OpenRouter preset <-> text input
        els.openrouterModelPreset.addEventListener('change', () => {
            const val = els.openrouterModelPreset.value;
            if (val !== '__custom__') {
                els.openrouterModel.value = val;
            } else {
                els.openrouterModel.value = '';
                els.openrouterModel.focus();
            }
        });

        els.openrouterModel.addEventListener('input', () => {
            const val = els.openrouterModel.value.trim();
            const presetOpts = Array.from(els.openrouterModelPreset.options).map(o => o.value);
            els.openrouterModelPreset.value = presetOpts.includes(val) ? val : '__custom__';
        });

        els.btnToggleCustomKey.addEventListener('click', () => {
            const input = els.customApiKey;
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        // Provider switch
        els.aiProvider.addEventListener('change', updateProviderFields);

        // AnkiConnect
        els.btnTestAnki.addEventListener('click', async () => {
            settings.ankiUrl = els.ankiUrl.value.trim() || DEFAULT_ANKI_URL;
            const connected = await testAnkiConnection();
            if (connected) {
                loadDecks();
                loadNoteTypes();
            }
        });

        els.btnRefreshDecks.addEventListener('click', loadDecks);
        els.btnRefreshNotetypes.addEventListener('click', loadNoteTypes);

        // Save deck/notetype selection live
        els.ankiDeck.addEventListener('change', () => {
            settings.ankiDeck = els.ankiDeck.value;
        });

        els.ankiNoteType.addEventListener('change', () => {
            settings.ankiNoteType = els.ankiNoteType.value;
        });

        // Generate
        els.btnGenerate.addEventListener('click', handleGenerate);
        els.wordInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleGenerate();
            }
        });

        // Fields
        els.btnClearFields.addEventListener('click', clearFields);
        els.btnAddAnki.addEventListener('click', handleAddToAnki);

        // History
        els.btnClearHistory.addEventListener('click', clearHistory);

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Esc to close settings
            if (e.key === 'Escape' && els.settingsPanel.classList.contains('open')) {
                closeSettings();
            }
            // Ctrl+Enter to add to Anki (when fields visible)
            if (e.ctrlKey && e.key === 'Enter' && els.fieldsSection.style.display !== 'none') {
                handleAddToAnki();
            }
        });
    }

    // ===== Init =====
    async function init() {
        loadSettings();
        renderHistory();
        bindEvents();

        // Try connecting to AnkiConnect silently on load
        try {
            const version = await ankiRequest('version');
            updateAnkiStatus(true, `AnkiConnect v${version}`);
            loadDecks();
            loadNoteTypes();
        } catch {
            // Anki not running, that's okay
        }

        // Focus word input
        els.wordInput.focus();
    }

    // Start the app
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
