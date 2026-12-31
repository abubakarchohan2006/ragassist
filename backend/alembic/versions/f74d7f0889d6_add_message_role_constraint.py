"""Add message role constraint

Revision ID: f74d7f0889d6
Revises: 27c5eb11be26
Create Date: 2026-12-13 19:56:31.530026

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f74d7f0889d6'
down_revision: Union[str, Sequence[str], None] = '27c5eb11be26'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_check_constraint(
        "check_message_role",
        "Message",
        "role IN ('user', 'assistant')"
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint(
        "check_message_role",
        "Message",
        type_="check"
    )
