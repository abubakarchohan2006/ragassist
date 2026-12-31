from langchain_google_genai import GoogleGenerativeAIEmbeddings

embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    output_dimensionality=768
)


def generate_embeddings(chunks):
    return embeddings.embed_documents(chunks)


def generate_query_embedding(question):
    return embeddings.embed_query(question)