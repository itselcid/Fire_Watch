"""initial_schema_with_pagerduty_features

Revision ID: 380d7316009c
Revises:
Create Date: 2026-02-06 23:28:57.218229

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '380d7316009c'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Create services table if it doesn't exist
    op.create_table(
        'services',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.String(), nullable=True),
        sa.Column('status', sa.String(), server_default='operational', nullable=True),
        sa.Column('escalation_timeout_minutes', sa.Integer(), server_default='30', nullable=True),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name')
    )

    # Create incident_notes table
    op.create_table(
        'incident_notes',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('incident_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('content', sa.String(), nullable=False),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.ForeignKeyConstraint(['incident_id'], ['incidents.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # Create incident_activities table
    op.create_table(
        'incident_activities',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('incident_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('action', sa.String(), nullable=False),
        sa.Column('details', sa.String(), nullable=True),
        sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.ForeignKeyConstraint(['incident_id'], ['incidents.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )

    # Add new columns to acknowledgments
    op.add_column('acknowledgments', sa.Column('created_at', sa.TIMESTAMP(timezone=True), server_default=sa.text('now()'), nullable=True))

    # Add new columns to incidents
    op.add_column('incidents', sa.Column('title', sa.String(), nullable=True))
    op.add_column('incidents', sa.Column('status', sa.String(), server_default='triggered', nullable=True))
    op.add_column('incidents', sa.Column('priority', sa.String(), server_default='P3', nullable=True))
    op.add_column('incidents', sa.Column('service_id', sa.Integer(), nullable=True))
    op.add_column('incidents', sa.Column('acknowledged_at', sa.TIMESTAMP(timezone=True), nullable=True))
    op.add_column('incidents', sa.Column('resolved_at', sa.TIMESTAMP(timezone=True), nullable=True))
    op.add_column('incidents', sa.Column('acknowledged_by_id', sa.Integer(), nullable=True))
    op.add_column('incidents', sa.Column('resolved_by_id', sa.Integer(), nullable=True))

    # Update existing incidents to have a title (copy from service_name if empty)
    op.execute("UPDATE incidents SET title = service_name WHERE title IS NULL")
    op.execute("UPDATE incidents SET status = 'triggered' WHERE status IS NULL")

    # Now make title NOT NULL
    op.alter_column('incidents', 'title', nullable=False)

    # Add foreign keys for new columns
    op.create_foreign_key('fk_incidents_resolved_by', 'incidents', 'users', ['resolved_by_id'], ['id'], ondelete='SET NULL')
    op.create_foreign_key('fk_incidents_acknowledged_by', 'incidents', 'users', ['acknowledged_by_id'], ['id'], ondelete='SET NULL')
    op.create_foreign_key('fk_incidents_service', 'incidents', 'services', ['service_id'], ['id'], ondelete='SET NULL')

    # Add new columns to users
    op.add_column('users', sa.Column('role', sa.String(), server_default='engineer', nullable=True))
    op.add_column('users', sa.Column('is_on_call', sa.Boolean(), server_default=sa.text('false'), nullable=True))
    op.add_column('users', sa.Column('phone', sa.String(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    # Drop user columns
    op.drop_column('users', 'phone')
    op.drop_column('users', 'is_on_call')
    op.drop_column('users', 'role')

    # Drop incident foreign keys and columns
    op.drop_constraint('fk_incidents_service', 'incidents', type_='foreignkey')
    op.drop_constraint('fk_incidents_acknowledged_by', 'incidents', type_='foreignkey')
    op.drop_constraint('fk_incidents_resolved_by', 'incidents', type_='foreignkey')
    op.drop_column('incidents', 'resolved_by_id')
    op.drop_column('incidents', 'acknowledged_by_id')
    op.drop_column('incidents', 'resolved_at')
    op.drop_column('incidents', 'acknowledged_at')
    op.drop_column('incidents', 'service_id')
    op.drop_column('incidents', 'priority')
    op.drop_column('incidents', 'status')
    op.drop_column('incidents', 'title')

    # Drop acknowledgments column
    op.drop_column('acknowledgments', 'created_at')

    # Drop new tables
    op.drop_table('incident_activities')
    op.drop_table('incident_notes')
    op.drop_table('services')
