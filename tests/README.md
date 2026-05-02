# Testing
Many of the features were tested using some of the following methods
## Unit Tests
For mathematical and logic based modules, I could write unit tests to verify their logic. This mainly included utility classes in this project. These were written in TypeScript using Vitest and are located in the `code/test/` directory of this repository. These tests can be run by navigating to the test directory and running `npm run test` in the terminal.

These were the last results of running these tests.
```bash
PS C:\Users\pgm10\Documents\Code\Projects\cauliflowa\code> npm run test

> cauliflowa@0.0.0 test
> vitest


 DEV  v4.1.5 C:/Users/pgm10/Documents/Code/Projects/cauliflowa/code

 ✓ test/render_util.test.ts (5 tests) 7ms
 ✓ test/math_util.test.ts (5 tests) 6ms

 Test Files  2 passed (2)
      Tests  10 passed (10)
   Start at  00:14:43
   Duration  374ms (transform 160ms, setup 0ms, import 259ms, tests 13ms, environment 0ms)

 PASS  Waiting for file changes...
       press h to show help, press q to quit
```

## Play Testing
Many of the other features, such as rendering and gameply were tested through playtesting using Vite. After making a change in the code I could visit a preview site to see the changes in effect. I would then test the new features I implemented to make sure they work, if something didn't work I would begin debugging.

Debugging was done using a more real time approach. I would add print commands and use the developer tools in the Chrome browser to inspect code, html, and logs. These helped me confirm that objects contained the right values and find trouble spots in the code. 