namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Which status an event may move to. Cancelled and Completed are final.
    /// </summary>
    public static class EventStatusRules
    {
        public static bool CanChange(RefListEventStatus from, RefListEventStatus to)
        {
            if (from == to)
                return true;

            return from switch
            {
                RefListEventStatus.Draft => to is RefListEventStatus.Published or RefListEventStatus.Cancelled,
                RefListEventStatus.Published => to is RefListEventStatus.Completed or RefListEventStatus.Cancelled,
                _ => false
            };
        }
    }
}
