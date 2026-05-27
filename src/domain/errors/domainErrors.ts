export class DomainError extends Error {
    constructor(message: string, public readonly code: string) {
        super(message);
        this.name = this.constructor.name;
    }
}

export class UserNotFoundError extends DomainError {
    constructor(userId: string) {
        super(`User ${userId} not found`, 'USER_NOT_FOUND');
    }
}

export class InvalidPreferenceError extends DomainError {
    constructor(message: string) {
        super(message, 'INVALID_PREFERENCE');
    }
}

export class InvalidQuietHoursError extends DomainError {
    constructor(message: string) {
        super(message, 'INVALID_QUIET_HOURS');
    }
}
