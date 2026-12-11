Feature: Read-only Meter Check classroom chatbot
  Fictional local records; no live model or provider calls.

  Scenario: A saved November answer includes its source
    Given a fresh isolated Meter Check practice browser
    When I ask "What is the saved November 2026 meter reading?"
    Then the saved November answer and source are shown
    And the complete practice state is unchanged

  Scenario: A missing December answer is not invented
    Given a fresh isolated Meter Check practice browser
    When I ask "What is the December 2026 meter reading?"
    Then a December no-match reply without a saved source is shown
    And the complete practice state is unchanged

  Scenario: A simulated lookup outage allows a safe retry
    Given a fresh isolated Meter Check practice browser
    When I ask "What is the saved November 2026 meter reading?"
    Then the saved November answer and source are shown
    When the test-only local lookup outage is enabled
    And I ask "What is the saved November 2026 meter reading?"
    Then a retry message replaces the old answer and source
    And the complete practice state is unchanged
    When the test-only local lookup outage is disabled
    And I ask "What is the saved November 2026 meter reading?"
    Then the saved November answer and source are shown
    And the complete practice state is unchanged
