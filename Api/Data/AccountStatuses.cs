namespace Api.Data;

public enum AccountStatuses : ushort
{
    Pending_Verification = 0,
    Verified = 1,
    Active = 2,
    Inactive = 3,
    Terminated = 4,
    Deleted = 5
}