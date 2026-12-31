"""Add embeddings to document chunks

Revision ID: b50d7e6860c6
Revises: 36e33a7fc4c3
Create Date: 2026-12-24 13:25:41.234346

"""
from typing import Sequence, Union
from pgvector.sqlalchemy import VECTOR
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b50d7e6860c6'
down_revision: Union[str, Sequence[str], None] = '36e33a7fc4c3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.add_column(
        'DocumentChunk',
        sa.Column('embedding', VECTOR(768), nullable=True)
    )


def downgrade() -> None:

    op.drop_column('DocumentChunk', 'embedding')

