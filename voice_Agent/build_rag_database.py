"""
Build RAG Database from PDFs
This script processes PDFs in the root folder, chunks them, and stores them in ChromaDB
for efficient retrieval in the RAG application.
"""

import os
import glob
import argparse
from pathlib import Path
from typing import List, Optional
from dotenv import load_dotenv

# LangChain imports for document processing
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document

load_dotenv(".env")

# --- CONFIGURATION ---
PDF_DIR = "."  # Root folder where PDFs are located
PERSIST_DIR = "./anantaaraa_knowledge_base"
MODEL_NAME = "all-MiniLM-L6-v2"  # Same as in kalpana_agent.py

# Chunking parameters optimized for large PDFs
CHUNK_SIZE = 1000  # Characters per chunk
CHUNK_OVERLAP = 200  # Overlap between chunks for context preservation

# Collections
SCIENTIFIC_COLLECTION = "scientific_manuals"
HERITAGE_COLLECTION = "heritage_stories"


def find_pdf_files(directory: str) -> List[str]:
    """Find all PDF files in the specified directory."""
    pdf_files = glob.glob(os.path.join(directory, "*.pdf"))
    pdf_files.sort()  # Sort for consistent processing order
    return pdf_files


def load_pdf(pdf_path: str) -> List[Document]:
    """Load a PDF file and return documents with metadata."""
    file_size_mb = os.path.getsize(pdf_path) / (1024 * 1024)
    print(f"📄 Loading PDF: {os.path.basename(pdf_path)} ({file_size_mb:.2f} MB)")
    try:
        loader = PyPDFLoader(pdf_path)
        documents = loader.load()
        
        # Add source file metadata to each page
        source_name = os.path.basename(pdf_path)
        for i, doc in enumerate(documents):
            if not doc.metadata.get("source"):
                doc.metadata["source"] = source_name
            doc.metadata["file_path"] = pdf_path
            # Show progress for very large PDFs
            if len(documents) > 100 and i % 50 == 0:
                print(f"   ⏳ Processed {i}/{len(documents)} pages...", end='\r')
        
        print(f"   ✅ Loaded {len(documents)} pages")
        return documents
    except Exception as e:
        print(f"   ❌ Error loading {pdf_path}: {e}")
        import traceback
        traceback.print_exc()
        return []


def chunk_documents(documents: List[Document], chunk_size: int = None, chunk_overlap: int = None) -> List[Document]:
    """Split documents into smaller chunks for better retrieval."""
    chunk_size = chunk_size or CHUNK_SIZE
    chunk_overlap = chunk_overlap or CHUNK_OVERLAP
    
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""]  # Try to preserve paragraphs
    )
    
    chunks = text_splitter.split_documents(documents)
    print(f"   ✂️ Split into {len(chunks)} chunks")
    return chunks


def determine_collection(pdf_path: str) -> str:
    """
    Determine which collection to use based on PDF filename or content.
    You can customize this logic based on your PDF naming convention.
    """
    filename = os.path.basename(pdf_path).lower()
    
    # You can customize this logic based on your PDF naming patterns
    # For now, defaulting to scientific_manuals
    # You might want to check filename patterns or content to decide
    if "heritage" in filename or "history" in filename or "story" in filename:
        return HERITAGE_COLLECTION
    else:
        return SCIENTIFIC_COLLECTION


def build_database(pdf_files: List[str], collection_name: str, recreate: bool = False, 
                   chunk_size: int = None, chunk_overlap: int = None):
    """Build or update the vector database for a specific collection."""
    chunk_size = chunk_size or CHUNK_SIZE
    chunk_overlap = chunk_overlap or CHUNK_OVERLAP
    
    print(f"\n{'='*60}")
    print(f"Building database for collection: {collection_name}")
    print(f"{'='*60}")
    
    # Initialize embedding function
    print(f"⚙️ Loading embedding model: {MODEL_NAME}...")
    embedding_fn = HuggingFaceEmbeddings(model_name=MODEL_NAME)
    
    # Initialize or connect to ChromaDB
    if recreate:
        print(f"🔄 Recreating database...")
        # Remove existing collection if it exists
        try:
            existing_db = Chroma(
                persist_directory=PERSIST_DIR,
                embedding_function=embedding_fn,
                collection_name=collection_name
            )
            existing_db.delete_collection()
        except:
            pass
    
    vector_db = Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_fn,
        collection_name=collection_name
    )
    
    # Process each PDF
    all_chunks = []
    for pdf_path in pdf_files:
        # Load PDF
        documents = load_pdf(pdf_path)
        if not documents:
            continue
        
        # Determine collection for this PDF
        pdf_collection = determine_collection(pdf_path)
        if pdf_collection != collection_name:
            print(f"   ⏭️ Skipping (belongs to '{pdf_collection}' collection)")
            continue
        
        # Chunk documents
        chunks = chunk_documents(documents, chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        all_chunks.extend(chunks)
    
    if not all_chunks:
        print(f"⚠️ No documents to add to collection '{collection_name}'")
        return
    
    # Add chunks to vector database (in batches for large datasets)
    print(f"\n💾 Adding {len(all_chunks)} chunks to vector database...")
    batch_size = 100  # Process in batches for better memory management
    try:
        if len(all_chunks) > batch_size:
            print(f"   Processing in batches of {batch_size}...")
            for i in range(0, len(all_chunks), batch_size):
                batch = all_chunks[i:i + batch_size]
                vector_db.add_documents(batch)
                print(f"   ⏳ Added {min(i + batch_size, len(all_chunks))}/{len(all_chunks)} chunks...", end='\r')
            print()  # New line after progress
        else:
            vector_db.add_documents(all_chunks)
        print(f"✅ Successfully added {len(all_chunks)} chunks to '{collection_name}' collection")
    except Exception as e:
        print(f"❌ Error adding documents: {e}")
        import traceback
        traceback.print_exc()
        raise
    
    # Verify the database
    count = vector_db._collection.count()
    print(f"📊 Total documents in '{collection_name}': {count}")


def test_retrieval(collection_name: str, test_queries: List[str] = None):
    """Test retrieval from the database."""
    if test_queries is None:
        test_queries = [
            "What are the main topics discussed?",
            "Summarize the key concepts",
        ]
    
    print(f"\n{'='*60}")
    print(f"Testing retrieval from '{collection_name}' collection")
    print(f"{'='*60}")
    
    embedding_fn = HuggingFaceEmbeddings(model_name=MODEL_NAME)
    vector_db = Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_fn,
        collection_name=collection_name
    )
    
    for query in test_queries:
        print(f"\n🔍 Query: {query}")
        results = vector_db.similarity_search(query, k=3)
        print(f"   Found {len(results)} results")
        for i, doc in enumerate(results[:2], 1):  # Show top 2
            metadata = doc.metadata
            snippet = doc.page_content[:300].replace("\n", " ")
            print(f"   Result {i} [Page {metadata.get('page', '?')}, Source: {metadata.get('source', '?')}]:")
            print(f"   {snippet}...")


def main():
    """Main function to build the RAG database."""
    parser = argparse.ArgumentParser(
        description="Build RAG Database from PDFs",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Build database from all PDFs in current directory
  python build_rag_database.py
  
  # Rebuild existing database (delete and recreate)
  python build_rag_database.py --recreate
  
  # Build for specific collection only
  python build_rag_database.py --collection scientific_manuals
  
  # Test retrieval after building
  python build_rag_database.py --test
        """
    )
    parser.add_argument(
        "--pdf-dir",
        type=str,
        default=PDF_DIR,
        help=f"Directory containing PDF files (default: {PDF_DIR})"
    )
    parser.add_argument(
        "--collection",
        type=str,
        choices=[SCIENTIFIC_COLLECTION, HERITAGE_COLLECTION, "all"],
        default="all",
        help="Collection to build (default: all)"
    )
    parser.add_argument(
        "--recreate",
        action="store_true",
        help="Delete and recreate existing collections"
    )
    parser.add_argument(
        "--test",
        action="store_true",
        help="Test retrieval after building"
    )
    parser.add_argument(
        "--chunk-size",
        type=int,
        default=CHUNK_SIZE,
        help=f"Chunk size in characters (default: {CHUNK_SIZE})"
    )
    parser.add_argument(
        "--chunk-overlap",
        type=int,
        default=CHUNK_OVERLAP,
        help=f"Chunk overlap in characters (default: {CHUNK_OVERLAP})"
    )
    
    args = parser.parse_args()
    
    print("🚀 Starting RAG Database Builder")
    print(f"📁 PDF Directory: {args.pdf_dir}")
    print(f"💾 Persist Directory: {PERSIST_DIR}")
    print(f"📏 Chunk Size: {args.chunk_size}, Overlap: {args.chunk_overlap}")
    
    # Find all PDFs
    pdf_files = find_pdf_files(args.pdf_dir)
    
    if not pdf_files:
        print(f"❌ No PDF files found in {args.pdf_dir}")
        return
    
    print(f"\n📚 Found {len(pdf_files)} PDF file(s):")
    total_size = 0
    for pdf in pdf_files:
        file_size = os.path.getsize(pdf) / (1024 * 1024)  # Size in MB
        total_size += file_size
        print(f"   - {os.path.basename(pdf)} ({file_size:.2f} MB)")
    print(f"   Total size: {total_size:.2f} MB")
    
    # Separate PDFs by collection
    scientific_pdfs = []
    heritage_pdfs = []
    
    for pdf_path in pdf_files:
        collection = determine_collection(pdf_path)
        if collection == SCIENTIFIC_COLLECTION:
            scientific_pdfs.append(pdf_path)
        else:
            heritage_pdfs.append(pdf_path)
    
    # Build databases based on collection selection
    if args.collection == "all":
        collections_to_build = []
        if scientific_pdfs:
            collections_to_build.append((SCIENTIFIC_COLLECTION, scientific_pdfs))
        if heritage_pdfs:
            collections_to_build.append((HERITAGE_COLLECTION, heritage_pdfs))
    elif args.collection == SCIENTIFIC_COLLECTION:
        collections_to_build = [(SCIENTIFIC_COLLECTION, scientific_pdfs)]
    else:
        collections_to_build = [(HERITAGE_COLLECTION, heritage_pdfs)]
    
    if not collections_to_build:
        print(f"⚠️ No PDFs found for collection '{args.collection}'")
        return
    
    # Build databases
    for collection_name, pdf_list in collections_to_build:
        if pdf_list:
            build_database(pdf_list, collection_name, recreate=args.recreate,
                          chunk_size=args.chunk_size, chunk_overlap=args.chunk_overlap)
    
    # Test retrieval if requested
    if args.test:
        print("\n" + "="*60)
        print("Running retrieval tests...")
        for collection_name, _ in collections_to_build:
            test_retrieval(collection_name)
    
    print("\n✅ Database building complete!")
    print(f"📂 Database stored in: {os.path.abspath(PERSIST_DIR)}")


if __name__ == "__main__":
    main()

