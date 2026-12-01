import util from "node:util";

util.inspect.styles.string = "white";

export class ColoredStatus {
    constructor(passed) {
        this.passed = passed;
    }

    [util.inspect.custom]() {
        return this.passed
            ? "\x1b[32mPASS\x1b[0m"
            : "\x1b[31mFAIL\x1b[0m";
    }
}