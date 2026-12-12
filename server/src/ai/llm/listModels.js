import "dotenv/config";

const response = await fetch("https://api.groq.com/openai/v1/models", {
  headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
});

const data = await response.json();

for (const model of data.data) {
  console.log(model.id);
}