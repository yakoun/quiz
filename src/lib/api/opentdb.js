import axios from 'axios';

const BASE_URL = 'https://opentdb.com/api.php';

// PERSISTENT CACHE (Session-wide v6.1)
const getSessionCache = () => {
  try {
    return JSON.parse(sessionStorage.getItem('qm_cache') || '{}');
  } catch { return {}; }
};
const setSessionCache = (key, val) => {
  try {
    const c = getSessionCache();
    c[key] = { val, time: Date.now() };
    sessionStorage.setItem('qm_cache', JSON.stringify(c));
  } catch {}
};

/**
 * Traduction via MyMemory API
 */
const translate = async (text, toLang) => {
  if (!text || !toLang || toLang === 'en') return text;
  try {
    const res = await axios.get(`https://api.mymemory.translated.net/get`, {
      params: { q: text, langpair: `en|${toLang}` },
      timeout: 5000
    });
    return res.data.responseData.translatedText || text;
  } catch (e) {
    return text;
  }
};

const translateQuestion = async (q, toLang) => {
  if (toLang === 'en') return q;
  const tQ = await translate(q.question, toLang);
  const tC = await translate(q.correct_answer, toLang);
  const tI = await Promise.all(q.incorrect_answers.map(ans => translate(ans, toLang)));
  
  return {
    ...q,
    question: tQ,
    correct_answer: tC,
    incorrect_answers: tI,
    all_answers: [tC, ...tI].sort(() => Math.random() - 0.5)
  };
};

export const fetchCategories = async () => {
  try {
    const res = await axios.get('https://opentdb.com/api_category.php');
    return res.data.trivia_categories;
  } catch (e) { throw e; }
};

// Global cooldown tracker
let lastFetch = 0;

export const fetchQuestions = async (amount = 10, category = '', difficulty = 'medium', signal, targetLang = 'en') => {
  const cacheKey = `${amount}-${category}-${difficulty}-${targetLang}`;
  const sCache = getSessionCache();
  
  // Reuse session cache if less than 30 mins old
  if (sCache[cacheKey] && Date.now() - sCache[cacheKey].time < 1800000) {
    return sCache[cacheKey].val;
  }

  // Rate limit check (minimum 5s between server hits)
  const now = Date.now();
  const diff = now - lastFetch;
  if (diff < 5000) {
    throw new Error("COOLDOWN"); // Custom error to be ignored by prefetch
  }

  lastFetch = now;

  try {
    const res = await axios.get(BASE_URL, {
      signal,
      params: {
        amount,
        type: 'multiple',
        category: category || undefined,
        difficulty: difficulty || undefined
      }
    });

    if (res.data.response_code !== 0) throw new Error("API Limit Reached");

    let questions = res.data.results.map(q => {
      const decode = (str) => {
        const txt = document.createElement('textarea');
        txt.innerHTML = str;
        return txt.value;
      };
      const cleanQ = {
        ...q,
        question: decode(q.question),
        correct_answer: decode(q.correct_answer),
        incorrect_answers: q.incorrect_answers.map(decode)
      };
      return {
        ...cleanQ,
        all_answers: [cleanQ.correct_answer, ...cleanQ.incorrect_answers].sort(() => Math.random() - 0.5)
      };
    });

    if (targetLang !== 'en') {
      questions = await Promise.all(questions.map(q => translateQuestion(q, targetLang)));
    }

    setSessionCache(cacheKey, questions);
    return questions;
  } catch (e) {
    throw e;
  }
};
