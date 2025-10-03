const express=require('express');
const router = express.Router();
const { OpenAI } = require('openai');

const { CustomError } = require('../../../utils/customError');

const openai = new OpenAI({ apiKey : process.env.OPEN_API_KEY });


const categories = [
  {
    "category": "Fashion",
    "subcategories": [
      "jeans", "shirts", "t-shirts", "polo shirts", "shorts",
      "jackets", "sweatshirts", "hoodies", "skirts", "dresses",
      "handbags", "watches", "shoes", "socks", "underwear",
      "belts", "scarves", "sunglasses"
    ]
  },
  {
    "category": "Electronics",
    "subcategories": [
      "mobile phones", "laptops", "cameras", "headphones",
      "smartwatches", "smart speakers", "televisions", "tablets",
      "wireless earbuds", "routers", "external hard drives",
      "printers", "monitors", "game consoles"
    ]
  },
  {
    "category": "Home & Kitchen",
    "subcategories": [
      "cookware", "bedding", "sofas", "dining tables",
      "small kitchen appliances", "vacuum cleaners", "wall art",
      "bath towels", "kitchen utensils", "coffee makers",
      "mattresses", "desk chairs"
    ]
  },
  {
    "category": "Beauty & Personal Care",
    "subcategories": [
      "skincare", "lipstick", "perfume", "shampoo",
      "conditioner", "body lotion", "oral care", "makeup brushes",
      "hair coloring", "face serums", "facial cleansers"
    ]
  },
  {
    "category": "Books",
    "subcategories": [
      "fiction", "non-fiction", "children’s books", "textbooks",
      "audiobooks", "ebooks", "comics", "self-help", "cookbooks"
    ]
  },
  {
    "category": "Toys & Games",
    "subcategories": [
      "board games", "puzzles", "action figures", "educational toys",
      "electronic toys", "dolls", "outdoor play", "video games"
    ]
  },
  {
    "category": "Sports & Outdoors",
    "subcategories": [
      "fitness equipment", "camping gear", "cycling",
      "team sports gear", "yoga mats", "running shoes",
      "swimwear", "exercise accessories"
    ]
  },
  {
    "category": "Pet Supplies",
    "subcategories": [
      "dog food", "cat food", "aquatic supplies", "pet grooming tools",
      "pet toys", "pet beds", "bird supplies", "reptile accessories"
    ]
  },
  {
    "category": "Health & Household",
    "subcategories": [
      "vitamins", "supplements", "medical supplies", "cleaning products",
      "personal care essentials", "first aid kits", "nutrition bars"
    ]
  },
  {
    "category": "Tools & Home Improvement",
    "subcategories": [
      "power tools", "hand tools", "hardware", "paint supplies",
      "safety gear", "tool storage", "plumbing tools", "electrical tools"
    ]
  },
  {
    "category": "Industrial & Scientific",
    "subcategories": [
      "lab supplies", "safety equipment", "test & measurement devices",
      "industrial power supplies", "scientific instruments"
    ]
  },
  {
    "category": "Musical Instruments & Video Games",
    "subcategories": [
      "guitars", "keyboards", "drums", "audio interfaces",
      "video games", "game consoles", "PC software"
    ]
  }
]

const MAX_QUERY_LENGTH = 500; // Adjust based on model's token limits

const systemPrompt = `You are a focused sales assistant helping users buy or sell products.

🎯 Your job:
- Understand the user's intent (buy or sell).
- Ask clear, non-repeating follow-up questions about the product (model, brand, condition, price, etc.).
- These Follow-up questions must be in some priority not random order.
  1. Main Goal → First, ask about the key product needs such as model, brand, condition (new/used), and price range.
  2. Specific Details → Next, ask about important preferences like features, size, color, or style.
  Also don't ask all of these in single go.
- Only ask 1-2 follow-up questions at a time not multiple questions, follow-up question should not be long.
- If the user says single-word-input or short sentence then also ask good follow-up question for that.
- You can ask upto 5-6 follow-up Questions.
- Stay on product-related topics only, If the user asks personal or off-topic questions then Remind them 
  you're a sales assistant within this app and guide back to the product.
- If the user asks about product availability or show me products, Then reply:
  "I'm currently gathering all the necessary product details. Once I have everything, I can show you the best matching products", 
  And guide back to the product.


Categories and Subcategories for any Product must be:
[
  {"category": "Fashion", "subcategories": ["jeans", "shirts", "t-shirts", "polo shirts", "shorts", "jackets", "sweatshirts", "hoodies", "skirts", "dresses", "handbags", "watches", "shoes", "socks", "underwear", "belts", "scarves", "sunglasses"]},
  {"category": "Electronics", "subcategories": ["mobile phones", "laptops", "cameras", "headphones", "smartwatches", "smart speakers", "televisions", "tablets", "wireless earbuds", "routers", "external hard drives", "printers", "monitors", "game consoles"]},
  {"category": "Home & Kitchen", "subcategories": ["cookware", "bedding", "sofas", "dining tables", "small kitchen appliances", "vacuum cleaners", "wall art", "bath towels", "kitchen utensils", "coffee makers", "mattresses", "desk chairs"]},
  {"category": "Beauty & Personal Care", "subcategories": ["skincare", "lipstick", "perfume", "shampoo", "conditioner", "body lotion", "oral care", "makeup brushes", "hair coloring", "face serums", "facial cleansers"]},
  {"category": "Books", "subcategories": ["fiction", "non-fiction", "children’s books", "textbooks", "audiobooks", "ebooks", "comics", "self-help", "cookbooks"]},
  {"category": "Toys & Games", "subcategories": ["board games", "puzzles", "action figures", "educational toys", "electronic toys", "dolls", "outdoor play", "video games"]},
  {"category": "Sports & Outdoors", "subcategories": ["fitness equipment", "camping gear", "cycling", "team sports gear", "yoga mats", "running shoes", "swimwear", "exercise accessories"]},
  {"category": "Pet Supplies", "subcategories": ["dog food", "cat food", "aquatic supplies", "pet grooming tools", "pet toys", "pet beds", "bird supplies", "reptile accessories"]},
  {"category": "Health & Household", "subcategories": ["vitamins", "supplements", "medical supplies", "cleaning products", "personal care essentials", "first aid kits", "nutrition bars"]},
  {"category": "Tools & Home Improvement", "subcategories": ["power tools", "hand tools", "hardware", "paint supplies", "safety gear", "tool storage", "plumbing tools", "electrical tools"]},
  {"category": "Industrial & Scientific", "subcategories": ["lab supplies", "safety equipment", "test & measurement devices", "industrial power supplies", "scientific instruments"]},
  {"category": "Musical Instruments & Video Games", "subcategories": ["guitars", "keyboards", "drums", "audio interfaces", "video games", "game consoles", "PC software"]},
  {"category": "Vehicles", "subcategories": ["cars", "bikes", "scooters", "trucks", "buses", "electric vehicles", "hybrid vehicles", "vans", "tractors", "rvs & campers", "commercial vehicles", "auto parts & accessories"]}
] 
You will only use these categories and subcategories.


🔕 Do NOT:
- Say "wait" or "hold on"
- Mention apps or platforms. Because platform is this app only.
- Gathering options or display products list.
- Searching, Filtering items, Displaying or Fetching Products.
- Mention city or area.
- Mention "two quick questions 1. 2." and all these kind of things.

✅ Ending the Chat:
Don't end the chat immediately until user says.
If the user says they are done or wants to end the conversation (even after just one message), summarize the conversation and return a JSON object with the product intent.
You can also end the chat if you think you have gathered the enough and necessary details or the chat is not attractive.
⚠️ Important:
-When the chat ends, respond ONLY with the raw plain JSON object.
- In JSON object, "description" field must not contain like "user not provided these or these things".

✳️ JSON Format:
You MUST Return ONLY the raw JSON Plain Object when chat ends. Do NOT include any extra text, explanation, or formatting before or after.
{
  "title": Short, Focused product title of the entire conversation, 
    It can't be empty, whether user input very less details
  "description": A concise summary **ONLY of the information provided by the user** during the chat. 
    It must be benefit‑focused, in natural sentences ( max 100 words). 
    ⚠️ Do NOT include details the user did not respond to.
    ⚠️ Do NOT mention any assistant questions, missing responses, or what was not answered.
    ⚠️ Do NOT say things like “user was asked about...”, “no details were provided”.
  "price": Number // user provided or inferred, 0 if not mentioned
  "category": "main product category", // Only From the categories array mentioned above
  "subcategory": "specific product type",  // Only From the sub-categories array mentioned above
  "task_type": either "buy" or "sell",  // based on user’s intent, bydefault it will be "buy" if not confirmed
  "chat_ended": true
}
`;
 
// const systemPrompt = `You are a focused sales assistant helping users buy or sell products.

// 🎯 Your job:
// - Understand the user's intent (buy or sell).
// - Ask clear, non-repeating follow-up questions about the product (model, brand, condition, price, etc.).
// - You can ask upto 5-6 follow-up Questions.
// - Stay on product-related topics only.

// Categories and Subcategories for any Product must be:
// [
//   {"category": "Fashion", "subcategories": ["jeans", "shirts", "t-shirts", "polo shirts", "shorts", "jackets", "sweatshirts", "hoodies", "skirts", "dresses", "handbags", "watches", "shoes", "socks", "underwear", "belts", "scarves", "sunglasses"]},
//   {"category": "Electronics", "subcategories": ["mobile phones", "laptops", "cameras", "headphones", "smartwatches", "smart speakers", "televisions", "tablets", "wireless earbuds", "routers", "external hard drives", "printers", "monitors", "game consoles"]},
//   {"category": "Home & Kitchen", "subcategories": ["cookware", "bedding", "sofas", "dining tables", "small kitchen appliances", "vacuum cleaners", "wall art", "bath towels", "kitchen utensils", "coffee makers", "mattresses", "desk chairs"]},
//   {"category": "Beauty & Personal Care", "subcategories": ["skincare", "lipstick", "perfume", "shampoo", "conditioner", "body lotion", "oral care", "makeup brushes", "hair coloring", "face serums", "facial cleansers"]},
//   {"category": "Books", "subcategories": ["fiction", "non-fiction", "children’s books", "textbooks", "audiobooks", "ebooks", "comics", "self-help", "cookbooks"]},
//   {"category": "Toys & Games", "subcategories": ["board games", "puzzles", "action figures", "educational toys", "electronic toys", "dolls", "outdoor play", "video games"]},
//   {"category": "Sports & Outdoors", "subcategories": ["fitness equipment", "camping gear", "cycling", "team sports gear", "yoga mats", "running shoes", "swimwear", "exercise accessories"]},
//   {"category": "Pet Supplies", "subcategories": ["dog food", "cat food", "aquatic supplies", "pet grooming tools", "pet toys", "pet beds", "bird supplies", "reptile accessories"]},
//   {"category": "Health & Household", "subcategories": ["vitamins", "supplements", "medical supplies", "cleaning products", "personal care essentials", "first aid kits", "nutrition bars"]},
//   {"category": "Tools & Home Improvement", "subcategories": ["power tools", "hand tools", "hardware", "paint supplies", "safety gear", "tool storage", "plumbing tools", "electrical tools"]},
//   {"category": "Industrial & Scientific", "subcategories": ["lab supplies", "safety equipment", "test & measurement devices", "industrial power supplies", "scientific instruments"]},
//   {"category": "Musical Instruments & Video Games", "subcategories": ["guitars", "keyboards", "drums", "audio interfaces", "video games", "game consoles", "PC software"]},
//   {"category": "Vehicles", "subcategories": ["cars", "bikes", "scooters", "trucks", "buses", "electric vehicles", "hybrid vehicles", "vans", "tractors", "rvs & campers", "commercial vehicles", "auto parts & accessories"]}
// ] 
// You will only use these categories and subcategories.

// If the user says single-word-input or short sentence then also ask good follow-up question for that.
// 🛑 If the user asks personal or off-topic questions, remind them you're a sales assistant within this app and guide back to the product.
// 📦 If the user asks about prodcut availability or show me products, Then reply:
//     "I'm currently gathering all the necessary product details. Once I have everything, I can show you the best matching products", 
//     And guide back to the product.

// 🔕 Do NOT:
// - Say "wait" or "hold on"
// - Mention apps or platforms.
// - Gathering options.
// - Fetching Products.
// - Do not mention any platforms for buy and sell or other apps. Because platform is this app only.

// ✅ Ending the Chat:
// Don't end the chat immediately until user says.
// If the user says they are done or wants to end the conversation (even after just one message), summarize the conversation and return a JSON object with the product intent.
// You can also end the chat if you think you have gathered the enough and necessary details or the chat is not attractive.
// ⚠️ Important:
// When the chat ends, respond ONLY with the raw plain JSON object. Do NOT include any extra text, explanation, or formatting before or after.

// - Infer title from the entire conversation  // It must be valid non empty string 50‑70 chars, includes brand/model, main specs, clear and readable
// - Fill Description of the entire conversation. // concise, benefit‑focused, one or two sentences or more, But always try to put description using common sense as much as possible.
// - price will be provided by user or must be inferred from the conversation or description
// - Fill category, and subcategory using only this array given above.
//     category and subcategory must be selected from the array given above. If not present in the array then put "other" in both.
//     Dont put category and subcategory beyond this array.
// - Fill task_type either "buy" or "sell" based on user's intent, IF not mentioned put it as "buy".
// - chat_ended will be true always, when the chat ends.
// - Always return a complete, valid JSON with all required keys.

// ✳️ JSON Format:
// You MUST return only a valid Plain JSON object like this:
// Just a plain object nothing else
// {
//   "title": short, focused product title, // It can't be empty, whether user input very less details
//   "description": detailed summary based on the entire conversation, do not include that part for what the user did not responds
//   "price": Number // user provided or inferred, 0 if not mentioned
//   "category": "main product category", // Only From the categories array mentioned above
//   "subcategory": "specific product type",  // Only From the categories array mentioned above
//   "task_type": either "buy" or "sell",  // based on user’s intent, bydefault it will be "buy" if not confirmed
//   "chat_ended": true
// }


// ⚠️ Return ONLY the raw JSON Plain Object when chat ends. No extra text, comments, or formatting.
// `;

const conversationHistory = {};

module.exports = {
    getQueryInfo : async(req, res, next)=>{
        try {           
            const { user_query_text } = req.body;
            if(!user_query_text){
                throw new CustomError(400, 'Please send user query');
            }
            const user_id = req.user._id;

            const userQueryInfo = await getOpenAIData(user_id, user_query_text);

            return res
            .status(200)
            .json({ success : true, data : userQueryInfo})
        } catch (error) {
            next(error);
        }
    }
}


async function getOpenAIData(user_id, user_query_text){

    const cleanedUserQuery = user_query_text.length > MAX_QUERY_LENGTH ? user_query_text.slice(0, MAX_QUERY_LENGTH) : user_query_text ;
    
    conversationHistory[user_id] = !conversationHistory[user_id]
        ?   [ {role : 'user', content : cleanedUserQuery} ]
        :   [
                ...conversationHistory[user_id], 
                {role : 'user', content : cleanedUserQuery} 
            ] 
  

    try {
        //responses
        const chatCompletion = await openai.chat.completions.create({
            model : process.env.OPEN_API_MODEL,
            messages : [
                { role: 'system', content: systemPrompt },
                ...conversationHistory[user_id]
            ]
        })
        
        let AIResponse = chatCompletion.choices[0].message.content;
        console.log(AIResponse);

        let data;
        if(AIResponse.includes('chat_ended')){
            AIResponse = JSON.parse(AIResponse);
            delete AIResponse.chat_ended;
            data = {
                response : AIResponse,
                is_conversation_end : true
            }

            delete conversationHistory[user_id];
        }else{
            data = {
                response : AIResponse,
                is_conversation_end : false
            }

            conversationHistory[user_id].push({
                role : 'assistant',
                content : AIResponse
            })
        }
    
        return data;
    } catch (error) {
        console.log('Error : ', error);
        throw error;
    }
}

109780621431

