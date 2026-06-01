# Pine X Pocket OS AI Data Isolation Plan

This is the future Supabase table shape for the private Pine X Assistant. Every user-owned table must include `user_id`. Team/business accounts should add `business_id` and membership checks.

## Tables

### profiles
- id
- user_id
- display_name
- preferred_language
- assistant_style

### business_profiles
- id
- user_id
- business_name
- business_type
- service_area
- vat_registered
- payment_terms
- tone_preference

### ai_chat_threads
- id
- user_id
- business_id
- title
- created_at
- updated_at

### ai_chat_messages
- id
- thread_id
- user_id
- role
- content
- metadata
- created_at

### ai_memory
- id
- user_id
- business_id
- type
- title
- content
- tags
- importance
- source
- created_at
- updated_at

### knowledge_sources
- id
- user_id
- business_id
- type
- title
- content
- metadata
- created_at

### knowledge_chunks
- id
- user_id
- business_id
- source_id
- content
- embedding
- metadata
- created_at

## RLS Rules

All user-owned rows must enforce `auth.uid() = user_id`.

For team accounts, policies must also verify that `auth.uid()` is a member of the row's `business_id`.

The AI backend must derive `user_id` from verified auth, never from the client body. The backend should load profile, jobs, customers, invoices, documents, chat messages, memory, and knowledge using the authenticated user scope before calling any AI provider.

Private customer data should not be written to logs except for minimal debugging metadata such as row counts and request ids.
