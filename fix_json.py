import re
import json
import sys

def fix_json_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()

    # Replace single backslash not followed by valid json escape sequence with double backslash
    fixed_text = re.sub(r'(?<!\\)\\(?!["\\/bfnrt])', r'\\\\', text)
    
    # Also replace \p with \\p, \t (if used incorrectly in latex) with \\t
    # Actually wait, \t might be matched by valid json escape. But what if it was \tan?
    # \tan in latex would be written as \tan. In JSON it would evaluate to <tab>an.
    # We should replace <tab>an with \\tan?
    # Let's see if the user wrote \tan or \\tan.
    # In json: "latex": "\frac{dh}{dt} = \pi h^2 \tan^2 \alpha \frac{dh}{dt}"
    # Wait, in the raw string, if they typed "\t", the python parser sees a tab.
    # If we read the file, we get the literal characters \ and t.
    # Oh! `f.read()` reads the literal `\` and `t`! It does not read it as a tab because it's a raw file read!
    # So the text in `text` has the characters `\` and `t`.
    # And JSON requires `\` to be escaped. So `\t` is valid JSON, but it turns into a tab.
    # If the user meant `\tan`, they wrote `\tan`. JSON parses `\t` as Tab, resulting in `<tab>an`.
    # But Katex requires `\tan`. So it should be `\\tan`.
    # Therefore, we SHOULD escape `\t` if it's meant to be latex!
    # But how do we know? Let's just blindly double all single backslashes that are part of latex.
    # Since it's a JSON file, any SINGLE backslash that isn't a deliberate JSON escape (like \n for new line, \" for quote) should be doubled.
    # Wait, the user probably didn't use \n or \t for layout, they used it for latex.
    # So let's replace ALL single backslashes except before " with double backslashes?
    # Let's do a simple fix: replace \ with \\ everywhere, but then fix \\" -> \"
    # No, that will mess up already correct \\ (turns to \\\\).
    
    # Let's write a simple custom replacer.
    result = []
    i = 0
    while i < len(text):
        if text[i] == '\\':
            if i + 1 < len(text):
                if text[i+1] == '"':
                    # It's an escaped quote \"
                    result.append('\\"')
                    i += 2
                    continue
                elif text[i+1] == '\\':
                    # It's already double \\
                    result.append('\\\\')
                    i += 2
                    continue
                else:
                    # Single backslash followed by something else. Escape it!
                    result.append('\\\\')
                    i += 1
                    continue
            else:
                result.append('\\\\')
                i += 1
                continue
        else:
            result.append(text[i])
            i += 1

    fixed_text = ''.join(result)

    try:
        data = json.loads(fixed_text)
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2)
        print('Fixed successfully.')
    except json.JSONDecodeError as e:
        print('Still invalid JSON:', e)
        print(fixed_text[max(0, e.pos-40):e.pos+40])
        sys.exit(1)

fix_json_file('src/data/Boards/Maths/calculus/application-of-derivatives.json')
