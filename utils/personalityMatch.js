export function calculatePersonalityMatch(user, event) {

    if (!user || !event) return null;

    const adventurousDifference = Math.abs(
        user.adventurous - event.adventurous
    );

    const socialDifference = Math.abs(
        user.social - event.social
    );

    const creativeDifference = Math.abs(
        user.creative - event.creative
    );

    const energeticDifference = Math.abs(
        user.energetic - event.energetic
    );

    const averageDifference = (
        adventurousDifference +
        socialDifference +
        creativeDifference +
        energeticDifference
    ) / 4;

    const match = 100 - averageDifference;

    return Number.isFinite(match) ? Math.round(match) : null;
}

export function getMatchColor(match) {

    if (match === null) {
        return "#658665";
    }

    if (match >= 80) {
        return "#33A474";
    } else if (match >= 50) {
        return "#C28C45";
    } else {
        return "#C75B5B";
    }
}