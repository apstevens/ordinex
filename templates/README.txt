WORD TEMPLATE SETUP INSTRUCTIONS
================================

To create a client letter template:

1. Open Microsoft Word

2. Create a new document with this content:

-----------------------------------
Your Law Firm Ltd
123 Business Street
London, UK

{currentDate}

{clientName}
{clientAddress}

Dear {clientName},

Re: {matterName} - Matter Reference: {matterNumber}

We are writing to update you on the progress of your matter.

Current Status: {matterStage}
Fee Earner: {feeEarnerName}
Matter Opened: {matterOpenDate}

If you have any questions, please contact {feeEarnerName} at {feeEarnerEmail}.

Yours sincerely,

{feeEarnerName}
{organisationName}
-----------------------------------

3. IMPORTANT: Use curly braces {} around field names exactly as shown

4. Save the file as:
   - Filename: client-letter.docx
   - Location: This folder (public/templates/)
   - Format: Word Document (.docx) - NOT .doc or .docm

5. Test by clicking "Generate Letter" in your app

Available Fields:
- {matterName} - Name of the matter
- {matterNumber} - Matter ID/reference
- {matterStage} - Current stage (Initial, Active, etc.)
- {matterOpenDate} - Date matter was opened
- {clientName} - Client name
- {clientEmail} - Client email
- {clientPhone} - Client phone
- {clientAddress} - Client address
- {feeEarnerName} - Fee earner name
- {feeEarnerEmail} - Fee earner email
- {currentDate} - Today's date
- {organisationName} - Your firm name
