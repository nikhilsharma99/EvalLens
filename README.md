# EvalLens – Generative AI Quality & Evaluation Platform

A local QA workbench for comparing smartphone AI responses across English, German, Hindi, Gujarati and Marathi. A fluent translation can reverse a direction or change a fare. EvalLens keeps the input, reference, output, score breakdown and reviewer decision together so a tester can reproduce that failure.

![Evaluation overview](screens/overview.png)

## Try a failure in two minutes

Run [setup and startup](INSTALLATION.md), then open [EvalLens](http://127.0.0.1:8060). In Test execution, search for Invoice amount. Select Challenge and run that row. Inspect the result, check the currency mismatch and file a defect. Repeating the same failure returns the existing ticket.

The initial workspace contains 75 cases, 162 simulated executions, reviewer examples and seven tickets. No paid credentials are required. Replay returns the expected string and Challenge injects a fixture error. Neither measures model capability.

![Dark theme defect board](screens/defects.png)

## Project map

- [User guide](USER_GUIDE.md) and [FAQ](FAQ.md)
- [Scoring](AI_EVALUATION_GUIDELINES.md) and [limitations](LIMITATIONS.md)
- [Architecture](ARCHITECTURE.md) and [API](API_DOCUMENTATION.md)
- [Test plan](TEST_PLAN.md), [cases](TEST_CASES.md), [testing](TESTING_GUIDELINES.md), [checklist](QA_CHECKLIST.md) and [bug template](BUG_REPORT_TEMPLATE.md)
- [Change log](CHANGELOG.md) and [implementation log](TASKS.md)

Keep this single-user application on loopback. Review exported reports for sensitive inputs before sharing.
