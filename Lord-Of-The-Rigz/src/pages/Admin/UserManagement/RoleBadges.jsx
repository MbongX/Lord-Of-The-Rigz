//helper component in a sense

function RoleBadges({roles}) {
    if (!Array.isArray(roles) || roles.length === 0)
    {
        return <span className="role-badge none">
            No role
        </span>
    }

    return (
        <>
            {roles.map((r) => (
                <span
                    key={r.userRoleID}
                    className={`role-badge ${r.role.toLowerCase()}`}
                >
                    {r.role}
                </span>
            ))}
        </>
    );
}

export default RoleBadges;